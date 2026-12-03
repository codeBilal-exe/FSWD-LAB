import { Injectable } from '@nestjs/common';
import { StoreService } from '../store/store.service';

@Injectable()
export class OrdersService {
  constructor(private readonly store: StoreService) {}
  findAll() { return this.store.getAll('orders'); }
  findOne(id: string) { return this.store.getOne('orders', id); }
  create(body: unknown) { return this.store.create('orders', body); }
  update(id: string, body: unknown) { return this.store.update('orders', id, body); }
  remove(id: string) { return this.store.delete('orders', id); }
}
