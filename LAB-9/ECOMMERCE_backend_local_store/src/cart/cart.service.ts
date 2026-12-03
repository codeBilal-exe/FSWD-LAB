import { Injectable } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { StoreService } from '../store/store.service';

@Injectable()
export class CartService {
  constructor(private readonly store: StoreService) {}
  findForUser(user: AuthUser) { return this.store.getCart(user); }
  addItem(user: AuthUser, productId: number, quantity?: number) {
    return this.store.addCartItem(user, productId, quantity);
  }
  updateItem(user: AuthUser, productId: number, quantity: number) {
    return this.store.updateCartItem(user, productId, quantity);
  }
  removeItem(user: AuthUser, productId: number) { return this.store.removeCartItem(user, productId); }
}
