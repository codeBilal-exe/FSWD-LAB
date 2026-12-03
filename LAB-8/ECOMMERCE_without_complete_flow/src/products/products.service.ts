import { Injectable } from '@nestjs/common';
import { StoreService } from '../store/store.service';

@Injectable()
export class ProductsService {
  constructor(private readonly store: StoreService) {}

  findAll() { return this.store.getAll('products'); }
  findOne(id: string) { return this.store.getOne('products', id); }
  create(body: unknown) { return this.store.create('products', body); }
  update(id: string, body: unknown) { return this.store.update('products', id, body); }
  remove(id: string) { return this.store.delete('products', id); }
}
