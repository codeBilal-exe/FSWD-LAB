import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post,
} from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { CurrentUser, Public, Roles } from '../auth/auth.decorators';
import {
  CartItemDto, ProductDto, ReviewDto, UpdateCartItemDto, UpdateProductDto,
} from './store.dto';
import { StoreService } from './store.service';

@Controller()
export class StoreController {
  constructor(private readonly store: StoreService) {}

  @Public()
  @Get('products')
  products() { return this.store.getProducts(); }

  @Public()
  @Get('products/:id')
  product(@Param('id', ParseIntPipe) id: number) { return this.store.getProduct(id); }

  @Roles('admin')
  @Post('products')
  createProduct(@Body() body: ProductDto) { return this.store.createProduct(body); }

  @Roles('admin')
  @Patch('products/:id')
  updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateProductDto,
  ) { return this.store.updateProduct(id, body); }

  @Roles('admin')
  @Delete('products/:id')
  deleteProduct(@Param('id', ParseIntPipe) id: number) { return this.store.deleteProduct(id); }

  @Public()
  @Get('reviews')
  reviews() { return this.store.getReviews(); }

  @Public()
  @Get('products/:id/reviews')
  productReviews(@Param('id', ParseIntPipe) id: number) { return this.store.getReviews(id); }

  @Roles('customer')
  @Post('reviews')
  createReview(@CurrentUser() user: AuthUser, @Body() body: ReviewDto) {
    return this.store.createReview(user, body);
  }

  @Roles('admin')
  @Get('customers')
  customers() { return this.store.getCustomers(); }

  @Roles('customer')
  @Get('cart/me')
  cart(@CurrentUser() user: AuthUser) { return this.store.getCart(user); }

  @Roles('customer')
  @Post('cart/me/items')
  addCartItem(@CurrentUser() user: AuthUser, @Body() body: CartItemDto) {
    return this.store.addCartItem(user, body.productId, body.quantity);
  }

  @Roles('customer')
  @Patch('cart/me/items/:productId')
  updateCartItem(
    @CurrentUser() user: AuthUser,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() body: UpdateCartItemDto,
  ) { return this.store.updateCartItem(user, productId, body.quantity); }

  @Roles('customer')
  @Delete('cart/me/items/:productId')
  removeCartItem(
    @CurrentUser() user: AuthUser,
    @Param('productId', ParseIntPipe) productId: number,
  ) { return this.store.removeCartItem(user, productId); }

  @Roles('customer')
  @Post('orders')
  checkout(@CurrentUser() user: AuthUser) { return this.store.checkout(user); }

  @Get('orders')
  orders(@CurrentUser() user: AuthUser) { return this.store.getOrders(user); }

  @Get('orders/:id')
  order(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.store.getOrder(user, id);
  }
}
