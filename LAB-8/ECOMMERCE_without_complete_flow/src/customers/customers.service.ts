import { Injectable } from '@nestjs/common';
import { StoreService } from '../store/store.service';

@Injectable()
export class CustomersService {
  constructor(private readonly store: StoreService) {}
  findAll() { return this.store.getAll('customers'); }
  findOne(id: string) { return this.store.getOne('customers', id); }
  create(body: unknown) { return this.store.create('customers', body); }
  update(id: string, body: unknown) { return this.store.update('customers', id, body); }
  remove(id: string) { return this.store.delete('customers', id); }
}
