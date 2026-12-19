import { Injectable } from '@nestjs/common';
import { StoreService } from '../store/store.service';

@Injectable()
export class ReviewsService {
  constructor(private readonly store: StoreService) {}
  findAll() { return this.store.getAll('reviews'); }
  findOne(id: string) { return this.store.getOne('reviews', id); }
  findForProduct(productId: string) {
    return (this.store.getAll('reviews') as unknown as Array<{ productId: number }>).filter(
      (review) => review.productId === Number(productId),
    );
  }
  create(body: unknown) { return this.store.create('reviews', body); }
  update(id: string, body: unknown) { return this.store.update('reviews', id, body); }
  remove(id: string) { return this.store.delete('reviews', id); }
}
