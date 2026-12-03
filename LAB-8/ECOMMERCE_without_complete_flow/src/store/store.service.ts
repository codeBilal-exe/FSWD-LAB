import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type RecordItem = { id: number; [key: string]: unknown };
type CartItem = { productId: number; quantity: number };
type StoreData = {
  products: RecordItem[];
  customers: RecordItem[];
  reviews: RecordItem[];
  orders: RecordItem[];
  carts: Record<string, CartItem[]>;
};

const resources = ['products', 'customers', 'reviews', 'orders'] as const;
type Resource = (typeof resources)[number];

@Injectable()
export class StoreService {
  private readonly databaseFile = join(process.cwd(), 'data', 'db.json');

  private read(): StoreData {
    return JSON.parse(readFileSync(this.databaseFile, 'utf8')) as StoreData;
  }

  private save(data: StoreData) {
    const temporaryFile = `${this.databaseFile}.tmp`;
    writeFileSync(temporaryFile, `${JSON.stringify(data, null, 2)}\n`);
    renameSync(temporaryFile, this.databaseFile);
  }

  private resource(value: string): Resource {
    if (!resources.includes(value as Resource)) {
      throw new NotFoundException('E-commerce API route not found.');
    }
    return value as Resource;
  }

  private object(value: unknown): Record<string, unknown> {
    if (!value || Array.isArray(value) || typeof value !== 'object') {
      throw new BadRequestException('Send a JSON object.');
    }
    return value as Record<string, unknown>;
  }

  private validate(resource: Resource, record: Record<string, unknown>) {
    const required: Record<Resource, string[]> = {
      products: ['name', 'category', 'price'],
      customers: ['name', 'email'],
      reviews: ['productId', 'customerName', 'rating', 'comment'],
      orders: ['customerId', 'items'],
    };
    const missing = required[resource].filter(
      (field) => record[field] === undefined || record[field] === '',
    );
    if (missing.length) {
      throw new BadRequestException(`Required fields: ${missing.join(', ')}.`);
    }
    if (
      resource === 'products' &&
      (!Number.isFinite(Number(record.price)) || Number(record.price) < 0)
    ) {
      throw new BadRequestException('price must be a non-negative number.');
    }
    if (
      resource === 'reviews' &&
      (!Number.isInteger(Number(record.rating)) ||
        Number(record.rating) < 1 ||
        Number(record.rating) > 5)
    ) {
      throw new BadRequestException('rating must be an integer from 1 to 5.');
    }
    if (resource === 'orders' && !Array.isArray(record.items)) {
      throw new BadRequestException('items must be an array.');
    }
  }

  getAll(value: string) {
    const resource = this.resource(value);
    return this.read()[resource];
  }

  getOne(value: string, idValue: string) {
    const resource = this.resource(value);
    const id = Number(idValue);
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('Use a valid record ID.');
    }
    const record = this.read()[resource].find((item) => item.id === id);
    if (!record) throw new NotFoundException('Record not found.');
    return record;
  }

  create(value: string, body: unknown) {
    const resource = this.resource(value);
    const data = this.read();
    const record = this.object(body);
    this.validate(resource, record);
    const created = {
      ...record,
      id: Math.max(0, ...data[resource].map((item) => item.id)) + 1,
      createdAt: new Date().toISOString(),
    } as RecordItem;
    data[resource].push(created);
    this.save(data);
    return created;
  }

  update(value: string, idValue: string, body: unknown) {
    const resource = this.resource(value);
    const id = Number(idValue);
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('Use a valid record ID.');
    }
    const data = this.read();
    const index = data[resource].findIndex((item) => item.id === id);
    if (index < 0) throw new NotFoundException('Record not found.');
    const updated = {
      ...data[resource][index],
      ...this.object(body),
      id,
      updatedAt: new Date().toISOString(),
    } as RecordItem;
    this.validate(resource, updated);
    data[resource][index] = updated;
    this.save(data);
    return updated;
  }

  delete(value: string, idValue: string) {
    const resource = this.resource(value);
    const id = Number(idValue);
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('Use a valid record ID.');
    }
    const data = this.read();
    const index = data[resource].findIndex((item) => item.id === id);
    if (index < 0) throw new NotFoundException('Record not found.');
    const [record] = data[resource].splice(index, 1);
    this.save(data);
    return { message: 'Record deleted.', record };
  }

  getCart(customerValue: string) {
    const customerId = this.customerId(customerValue);
    const items = this.read().carts[String(customerId)] || [];
    return { customerId, items };
  }

  addToCart(customerValue: string, body: unknown) {
    const customerId = this.customerId(customerValue);
    const input = this.object(body);
    const data = this.read();
    const productId = Number(input.productId);
    const product = data.products.find((item) => item.id === productId);
    if (!product) throw new NotFoundException('Product not found.');
    const quantity = Number(input.quantity ?? 1);
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new BadRequestException('quantity must be a positive integer.');
    }
    const items = data.carts[String(customerId)] || [];
    const line = items.find((item) => item.productId === productId);
    if ((line?.quantity || 0) + quantity > Number(product.stock ?? 0)) {
      throw new BadRequestException('Requested quantity exceeds available stock.');
    }
    if (line) line.quantity += quantity;
    else items.push({ productId, quantity });
    data.carts[String(customerId)] = items;
    this.save(data);
    return { customerId, items };
  }

  updateCartItem(customerValue: string, productValue: string, body: unknown) {
    const customerId = this.customerId(customerValue);
    const productId = this.customerId(productValue);
    const quantity = Number(this.object(body).quantity);
    const data = this.read();
    const items = data.carts[String(customerId)] || [];
    const line = items.find((item) => item.productId === productId);
    const product = data.products.find((item) => item.id === productId);
    if (!line || !product) throw new NotFoundException('Cart item not found.');
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new BadRequestException('quantity must be a positive integer.');
    }
    if (quantity > Number(product.stock ?? 0)) {
      throw new BadRequestException('Requested quantity exceeds available stock.');
    }
    line.quantity = quantity;
    this.save(data);
    return { customerId, items };
  }

  removeCartItem(customerValue: string, productValue: string) {
    const customerId = this.customerId(customerValue);
    const productId = this.customerId(productValue);
    const data = this.read();
    data.carts[String(customerId)] = (data.carts[String(customerId)] || []).filter(
      (item) => item.productId !== productId,
    );
    this.save(data);
    return { customerId, items: data.carts[String(customerId)] };
  }

  clearCart(customerValue: string) {
    const customerId = this.customerId(customerValue);
    const data = this.read();
    data.carts[String(customerId)] = [];
    this.save(data);
    return { customerId, items: [] };
  }

  private customerId(value: string) {
    const id = Number(value);
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('Use a positive integer ID.');
    }
    return id;
  }
}
