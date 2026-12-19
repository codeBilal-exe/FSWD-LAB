import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthUser } from '../common/models';
import { CartItemEntity } from '../database/entities/cart-item.entity';
import { ProductEntity } from '../database/entities/product.entity';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItemEntity) private readonly cart: Repository<CartItemEntity>,
    @InjectRepository(ProductEntity) private readonly products: Repository<ProductEntity>,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  private customerId(user: AuthUser): number {
    if (!user.customerId) {
      throw new BadRequestException('A customer account is required for this action.');
    }
    return user.customerId;
  }

  async getCart(user: AuthUser) {
    const customerId = this.customerId(user);
    const lines = await this.cart.find({ where: { customerId }, order: { productId: 'ASC' } });
    return {
      customerId,
      items: lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
    };
  }

  async addItem(user: AuthUser, productId: number, quantity = 1) {
    const customerId = this.customerId(user);

    await this.dataSource.transaction(async (manager) => {
      // Lock the product row so two simultaneous requests cannot both pass the stock check.
      const product = await manager
        .getRepository(ProductEntity)
        .createQueryBuilder('product')
        .setLock('pessimistic_write')
        .where('product.id = :productId', { productId })
        .getOne();
      if (!product) throw new NotFoundException('Product not found.');

      const line = await manager.findOneBy(CartItemEntity, { customerId, productId });
      const current = line?.quantity ?? 0;
      if (current + quantity > product.stock) {
        throw new ConflictException('Requested quantity exceeds available stock.');
      }

      if (line) {
        await manager.update(CartItemEntity, { id: line.id }, { quantity: current + quantity });
      } else {
        await manager.save(manager.create(CartItemEntity, { customerId, productId, quantity }));
      }
    });

    return this.getCart(user);
  }

  async updateItem(user: AuthUser, productId: number, quantity: number) {
    const customerId = this.customerId(user);
    const [line, product] = await Promise.all([
      this.cart.findOneBy({ customerId, productId }),
      this.products.findOneBy({ id: productId }),
    ]);
    if (!line || !product) throw new NotFoundException('Cart item not found.');
    if (quantity > product.stock) {
      throw new ConflictException('Requested quantity exceeds available stock.');
    }
    await this.cart.update({ id: line.id }, { quantity });
    return this.getCart(user);
  }

  async removeItem(user: AuthUser, productId: number) {
    const customerId = this.customerId(user);
    await this.cart.delete({ customerId, productId });
    return this.getCart(user);
  }
}
