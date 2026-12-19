import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { StoredUser, AuthUser } from '../auth/auth.types';
import { ProductDto, ReviewDto, UpdateProductDto } from './store.dto';

type Product = {
  id: number; name: string; category: string; description?: string;
  price: number; stock: number; createdAt?: string; updatedAt?: string;
};
type Customer = { id: number; name: string; email: string; createdAt: string };
type CartLine = { productId: number; quantity: number };
type ShippingAddress = {
  firstName: string; lastName: string; phone: string; addressLine1: string;
  addressLine2?: string; city: string; region: string; postalCode: string; country: string;
};
type Order = {
  id: number; customerId: number; items: Array<{ productId: number; name: string; price: number; quantity: number }>;
  total: number; shippingAddress: ShippingAddress; paymentMethod: 'cash_on_delivery';
  paymentStatus: 'pending' | 'paid'; status: 'placed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string; updatedAt?: string;
};
type Database = {
  products: Product[]; customers: Customer[]; users: StoredUser[];
  reviews: Array<Record<string, unknown> & { id: number; productId: number }>;
  orders: Order[]; carts: Record<string, CartLine[]>;
};

@Injectable()
export class StoreService {
  private readonly dbFile = join(process.cwd(), 'data', 'db.json');

  private read(): Database {
    return JSON.parse(readFileSync(this.dbFile, 'utf8')) as Database;
  }

  private save(db: Database) {
    const tempFile = `${this.dbFile}.tmp`;
    writeFileSync(tempFile, `${JSON.stringify(db, null, 2)}\n`);
    renameSync(tempFile, this.dbFile);
  }

  private nextId(records: Array<{ id: number }>) {
    return Math.max(0, ...records.map((record) => record.id)) + 1;
  }

  private customerId(user: AuthUser) {
    if (user.role !== 'customer' || !user.customerId) {
      throw new BadRequestException('A customer account is required for this action.');
    }
    return user.customerId;
  }

  getProducts() { return this.read().products; }

  getProduct(id: number) {
    const product = this.read().products.find((item) => item.id === id);
    if (!product) throw new NotFoundException('Product not found.');
    return product;
  }

  createProduct(input: ProductDto) {
    const db = this.read();
    const product: Product = {
      ...input, stock: input.stock ?? 0, id: this.nextId(db.products),
      createdAt: new Date().toISOString(),
    };
    db.products.push(product);
    this.save(db);
    return product;
  }

  updateProduct(id: number, input: UpdateProductDto) {
    const db = this.read();
    const index = db.products.findIndex((item) => item.id === id);
    if (index < 0) throw new NotFoundException('Product not found.');
    db.products[index] = {
      ...db.products[index], ...input, id, updatedAt: new Date().toISOString(),
    };
    this.save(db);
    return db.products[index];
  }

  deleteProduct(id: number) {
    const db = this.read();
    const index = db.products.findIndex((item) => item.id === id);
    if (index < 0) throw new NotFoundException('Product not found.');
    const [product] = db.products.splice(index, 1);
    this.save(db);
    return { message: 'Product deleted.', product };
  }

  getReviews(productId?: number) {
    const reviews = this.read().reviews;
    return productId ? reviews.filter((review) => review.productId === productId) : reviews;
  }

  createReview(user: AuthUser, input: ReviewDto) {
    const db = this.read();
    if (!db.products.some((product) => product.id === input.productId)) {
      throw new NotFoundException('Product not found.');
    }
    const review = {
      id: this.nextId(db.reviews), productId: input.productId,
      customerId: this.customerId(user), customerName: user.name,
      rating: input.rating, comment: input.comment,
      createdAt: new Date().toISOString(),
    };
    db.reviews.push(review);
    this.save(db);
    return review;
  }

  getCustomers() {
    return this.read().customers;
  }

  getCart(user: AuthUser) {
    const customerId = this.customerId(user);
    return { customerId, items: this.read().carts[String(customerId)] || [] };
  }

  addCartItem(user: AuthUser, productId: number, quantity = 1) {
    const customerId = this.customerId(user);
    const db = this.read();
    const product = db.products.find((item) => item.id === productId);
    if (!product) throw new NotFoundException('Product not found.');
    const items = db.carts[String(customerId)] || [];
    const line = items.find((item) => item.productId === productId);
    if ((line?.quantity || 0) + quantity > product.stock) {
      throw new ConflictException('Requested quantity exceeds available stock.');
    }
    if (line) line.quantity += quantity;
    else items.push({ productId, quantity });
    db.carts[String(customerId)] = items;
    this.save(db);
    return { customerId, items };
  }

  updateCartItem(user: AuthUser, productId: number, quantity: number) {
    const customerId = this.customerId(user);
    const db = this.read();
    const items = db.carts[String(customerId)] || [];
    const line = items.find((item) => item.productId === productId);
    const product = db.products.find((item) => item.id === productId);
    if (!line || !product) throw new NotFoundException('Cart item not found.');
    if (quantity > product.stock) {
      throw new ConflictException('Requested quantity exceeds available stock.');
    }
    line.quantity = quantity;
    this.save(db);
    return { customerId, items };
  }

  removeCartItem(user: AuthUser, productId: number) {
    const customerId = this.customerId(user);
    const db = this.read();
    db.carts[String(customerId)] = (db.carts[String(customerId)] || [])
      .filter((item) => item.productId !== productId);
    this.save(db);
    return { customerId, items: db.carts[String(customerId)] };
  }

  checkout(user: AuthUser, shippingAddress: ShippingAddress) {
    const customerId = this.customerId(user);
    const db = this.read();
    const cart = db.carts[String(customerId)] || [];
    if (cart.length === 0) throw new BadRequestException('Your cart is empty.');
    const orderItems = cart.map((line) => {
      const product = db.products.find((item) => item.id === line.productId);
      if (!product) throw new NotFoundException(`Product ${line.productId} not found.`);
      if (line.quantity > product.stock) {
        throw new ConflictException(`${product.name} does not have enough stock.`);
      }
      return { product, line };
    });
    let total = 0;
    const items = orderItems.map(({ product, line }) => {
      product.stock -= line.quantity;
      total += product.price * line.quantity;
      return { productId: product.id, name: product.name, price: product.price, quantity: line.quantity };
    });
    const order: Order = {
      id: this.nextId(db.orders), customerId, items, total,
      shippingAddress, paymentMethod: 'cash_on_delivery', paymentStatus: 'pending',
      status: 'placed', createdAt: new Date().toISOString(),
    };
    db.orders.push(order);
    db.carts[String(customerId)] = [];
    this.save(db);
    return order;
  }

  updateOrderStatus(user: AuthUser, orderId: number, status: Order['status']) {
    if (user.role !== 'admin') throw new ForbiddenException('Only an administrator can update order fulfillment.');
    const db = this.read();
    const order = db.orders.find((item) => item.id === orderId);
    if (!order) throw new NotFoundException('Order not found.');
    const nextStatuses: Record<string, string[]> = {
      placed: ['processing', 'cancelled'],
      processing: ['shipped', 'cancelled'],
      shipped: ['delivered'],
      delivered: [],
      cancelled: [],
    };
    if (!nextStatuses[order.status]?.includes(status)) {
      throw new ConflictException(`Order cannot move from ${order.status} to ${status}.`);
    }
    if (status === 'cancelled') {
      for (const item of order.items) {
        const product = db.products.find((entry) => entry.id === item.productId);
        if (product) product.stock = Number(product.stock || 0) + item.quantity;
      }
    }
    order.status = status;
    order.paymentMethod = order.paymentMethod || 'cash_on_delivery';
    order.paymentStatus = order.paymentStatus || 'pending';
    if (status === 'delivered') order.paymentStatus = 'paid';
    order.updatedAt = new Date().toISOString();
    this.save(db);
    return order;
  }

  getOrders(user: AuthUser) {
    const db = this.read();
    return user.role === 'admin'
      ? db.orders
      : db.orders.filter((order) => order.customerId === this.customerId(user));
  }

  getOrder(user: AuthUser, orderId: number) {
    const order = this.read().orders.find((item) => item.id === orderId);
    if (!order) throw new NotFoundException('Order not found.');
    if (user.role !== 'admin' && order.customerId !== this.customerId(user)) {
      throw new NotFoundException('Order not found.');
    }
    return order;
  }

  findUserByEmail(email: string) {
    return this.read().users.find((user) => user.email === email.toLowerCase());
  }

  addUser(name: string, email: string, passwordHash: string, passwordSalt: string, role: 'admin' | 'customer') {
    const db = this.read();
    const normalizedEmail = email.toLowerCase();
    if (db.users.some((user) => user.email === normalizedEmail)) {
      throw new ConflictException('An account with this email already exists.');
    }
    let customerId: number | null = null;
    if (role === 'customer') {
      customerId = this.nextId(db.customers);
      db.customers.push({
        id: customerId, name, email: normalizedEmail,
        createdAt: new Date().toISOString(),
      });
    }
    const user: StoredUser = {
      id: this.nextId(db.users), name, email: normalizedEmail, role,
      customerId, passwordHash, passwordSalt,
    };
    db.users.push(user);
    this.save(db);
    return user;
  }
}
