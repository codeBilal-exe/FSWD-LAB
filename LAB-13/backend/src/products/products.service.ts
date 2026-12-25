import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from '../database/entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductEntity) private readonly products: Repository<ProductEntity>,
  ) {}

  findAll(): Promise<ProductEntity[]> {
    return this.products.find({ order: { id: 'ASC' } });
  }

  async requireProduct(id: number): Promise<ProductEntity> {
    const product = await this.products.findOneBy({ id });
    if (!product) throw new NotFoundException('Product not found.');
    return product;
  }

  findOne(id: number): Promise<ProductEntity> {
    return this.requireProduct(id);
  }

  create(dto: CreateProductDto): Promise<ProductEntity> {
    return this.products.save(
      this.products.create({
        name: dto.name,
        category: dto.category,
        description: dto.description || null,
        imageUrl: dto.imageUrl || null,
        price: dto.price,
        stock: dto.stock ?? 0,
        updatedAt: null,
      }),
    );
  }

  async update(id: number, dto: UpdateProductDto): Promise<ProductEntity> {
    const changes: Partial<ProductEntity> = {};
    if (dto.name !== undefined) changes.name = dto.name;
    if (dto.category !== undefined) changes.category = dto.category;
    if (dto.description !== undefined) changes.description = dto.description;
    if (dto.imageUrl !== undefined) changes.imageUrl = dto.imageUrl;
    if (dto.price !== undefined) changes.price = dto.price;
    if (dto.stock !== undefined) changes.stock = dto.stock;
    if (Object.keys(changes).length === 0) return this.requireProduct(id);

    changes.updatedAt = new Date();
    const result = await this.products.update({ id }, changes);
    if (!result.affected) throw new NotFoundException('Product not found.');
    return this.requireProduct(id);
  }

  async remove(id: number): Promise<{ message: string; product: ProductEntity }> {
    const product = await this.requireProduct(id);
    await this.products.delete({ id });
    return { message: 'Product deleted.', product };
  }
}
