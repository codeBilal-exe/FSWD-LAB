import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/models';
import { ReviewEntity } from '../database/entities/review.entity';
import { ProductsService } from '../products/products.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(ReviewEntity) private readonly reviews: Repository<ReviewEntity>,
    private readonly products: ProductsService,
  ) {}

  findAll(productId?: number): Promise<ReviewEntity[]> {
    return this.reviews.find({
      where: productId === undefined ? {} : { productId },
      order: { id: 'ASC' },
    });
  }

  async create(user: AuthUser, dto: CreateReviewDto): Promise<ReviewEntity> {
    await this.products.requireProduct(dto.productId);
    if (!user.customerId) {
      throw new BadRequestException('A customer account is required for this action.');
    }
    return this.reviews.save(
      this.reviews.create({
        productId: dto.productId,
        customerId: user.customerId,
        customerName: user.name,
        rating: dto.rating,
        comment: dto.comment,
      }),
    );
  }
}
