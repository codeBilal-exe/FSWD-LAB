import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthUser } from '../common/models';
import { Role } from '../common/roles';
import { CartItemEntity } from '../database/entities/cart-item.entity';
import { OrderItemEntity } from '../database/entities/order-item.entity';
import { OrderEntity } from '../database/entities/order.entity';
import { ProductEntity } from '../database/entities/product.entity';
import { CheckoutDto } from './dto/checkout.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

export interface OrderResponse {
  id: number;
  customerId: number;
  items: Array<{ productId: number; name: string; price: number; quantity: number }>;
  total: number;
  status: string;
  shippingAddress: OrderEntity['shippingAddress'];
  paymentMethod: string;
  paymentStatus: string;
  createdAt: Date;
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(OrderEntity) private readonly orders: Repository<OrderEntity>,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  private customerId(user: AuthUser): number {
    if (!user.customerId) {
      throw new BadRequestException('A customer account is required for this action.');
    }
    return user.customerId;
  }

  private toResponse(order: OrderEntity, items: OrderItemEntity[]): OrderResponse {
    return {
      id: order.id,
      customerId: order.customerId,
      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      total: order.total,
      status: order.status,
      shippingAddress: order.shippingAddress,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
    };
  }

  async checkout(user: AuthUser, dto: CheckoutDto): Promise<OrderResponse> {
    const customerId = this.customerId(user);

    // Everything below commits together or rolls back together.
    return this.dataSource.transaction(async (manager) => {
      const lines = await manager.find(CartItemEntity, {
        where: { customerId },
        order: { productId: 'ASC' },
      });
      if (lines.length === 0) throw new BadRequestException('Your cart is empty.');

      let total = 0;
      const items: OrderItemEntity[] = [];
      for (const line of lines) {
        const product = await manager
          .getRepository(ProductEntity)
          .createQueryBuilder('product')
          .setLock('pessimistic_write')
          .where('product.id = :productId', { productId: line.productId })
          .getOne();
        if (!product) throw new NotFoundException(`Product ${line.productId} not found.`);
        if (line.quantity > product.stock) {
          throw new ConflictException(`${product.name} does not have enough stock.`);
        }

        total += product.price * line.quantity;
        items.push(
          manager.create(OrderItemEntity, {
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: line.quantity,
          }),
        );
        await manager.update(
          ProductEntity,
          { id: product.id },
          { stock: product.stock - line.quantity, updatedAt: new Date() },
        );
      }

      const order = await manager.save(
        manager.create(OrderEntity, {
          customerId,
          total: Math.round(total * 100) / 100,
          status: 'placed',
          shippingAddress: dto.shippingAddress,
          paymentMethod: 'cash_on_delivery',
          paymentStatus: 'pending',
        }),
      );
      for (const item of items) item.orderId = order.id;
      await manager.save(items);
      await manager.delete(CartItemEntity, { customerId });

      return this.toResponse(order, items);
    });
  }

  async updateStatus(id: number, status: UpdateOrderStatusDto['status'], user: AuthUser): Promise<OrderResponse> {
    if (user.role !== Role.ADMIN) throw new ForbiddenException('Only an administrator can update order fulfillment.');

    return this.dataSource.transaction(async (manager) => {
      const order = await manager
        .getRepository(OrderEntity)
        .createQueryBuilder('storeOrder')
        .setLock('pessimistic_write')
        .where('storeOrder.id = :id', { id })
        .getOne();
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

      const items = await manager.find(OrderItemEntity, {
        where: { orderId: order.id },
        order: { productId: 'ASC' },
      });
      if (status === 'cancelled') {
        for (const item of items) {
          const product = await manager
            .getRepository(ProductEntity)
            .createQueryBuilder('product')
            .setLock('pessimistic_write')
            .where('product.id = :productId', { productId: item.productId })
            .getOne();
          if (product) {
            await manager.update(ProductEntity, { id: product.id }, {
              stock: product.stock + item.quantity,
              updatedAt: new Date(),
            });
          }
        }
      }

      order.status = status;
      if (status === 'delivered') order.paymentStatus = 'paid';
      await manager.save(order);
      return this.toResponse(order, items);
    });
  }

  async findAll(user: AuthUser): Promise<OrderResponse[]> {
    const where = user.role === Role.ADMIN ? {} : { customerId: this.customerId(user) };
    const orders = await this.orders.find({
      where,
      relations: { items: true },
      order: { id: 'ASC', items: { id: 'ASC' } },
    });
    return orders.map((order) => this.toResponse(order, order.items ?? []));
  }

  async findOne(user: AuthUser, id: number): Promise<OrderResponse> {
    const where =
      user.role === Role.ADMIN ? { id } : { id, customerId: this.customerId(user) };
    const order = await this.orders.findOne({
      where,
      relations: { items: true },
      order: { items: { id: 'ASC' } },
    });
    if (!order) throw new NotFoundException('Order not found.');
    return this.toResponse(order, order.items ?? []);
  }
}
