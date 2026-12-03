import { Injectable } from '@nestjs/common';
import { StoreService } from '../store/store.service';

@Injectable()
export class CartService {
  constructor(private readonly store: StoreService) {}
  findForCustomer(customerId: string) { return this.store.getCart(customerId); }
  addItem(customerId: string, body: unknown) { return this.store.addToCart(customerId, body); }
  updateItem(customerId: string, productId: string, body: unknown) {
    return this.store.updateCartItem(customerId, productId, body);
  }
  removeItem(customerId: string, productId: string) {
    return this.store.removeCartItem(customerId, productId);
  }
  clear(customerId: string) { return this.store.clearCart(customerId); }
}
