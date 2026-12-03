import { Injectable } from '@nestjs/common';
import { StoreService } from '../store/store.service';

@Injectable()
export class CustomersService {
  constructor(private readonly store: StoreService) {}
  findAll() { return this.store.getCustomers(); }
}
