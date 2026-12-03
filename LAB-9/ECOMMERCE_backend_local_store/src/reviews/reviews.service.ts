import { Injectable } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { ReviewDto } from '../store/store.dto';
import { StoreService } from '../store/store.service';

@Injectable()
export class ReviewsService {
  constructor(private readonly store: StoreService) {}
  findAll() { return this.store.getReviews(); }
  findForProduct(productId: number) { return this.store.getReviews(productId); }
  create(user: AuthUser, input: ReviewDto) { return this.store.createReview(user, input); }
}
