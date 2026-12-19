import { Injectable } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { StoreService } from '../store/store.service';
import { CheckoutDto } from './dto/checkout.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly store: StoreService) {}
  checkout(user: AuthUser, body: CheckoutDto) { return this.store.checkout(user, body.shippingAddress); }
  updateStatus(user: AuthUser, id: number, status: UpdateOrderStatusDto['status']) {
    return this.store.updateOrderStatus(user, id, status);
  }
  findAll(user: AuthUser) { return this.store.getOrders(user); }
  findOne(user: AuthUser, id: number) { return this.store.getOrder(user, id); }
}
