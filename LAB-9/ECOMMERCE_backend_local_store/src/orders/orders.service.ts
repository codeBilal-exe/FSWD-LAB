import { Injectable } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { StoreService } from '../store/store.service';

@Injectable()
export class OrdersService {
  constructor(private readonly store: StoreService) {}
  checkout(user: AuthUser) { return this.store.checkout(user); }
  findAll(user: AuthUser) { return this.store.getOrders(user); }
  findOne(user: AuthUser, id: number) { return this.store.getOrder(user, id); }
}
