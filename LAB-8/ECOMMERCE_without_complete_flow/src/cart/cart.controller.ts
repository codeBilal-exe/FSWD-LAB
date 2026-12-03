import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}
  @Get(':customerId') find(@Param('customerId') customerId: string) {
    return this.cart.findForCustomer(customerId);
  }
  @Post(':customerId') add(@Param('customerId') customerId: string, @Body() body: unknown) {
    return this.cart.addItem(customerId, body);
  }
  @Patch(':customerId/:productId') update(
    @Param('customerId') customerId: string,
    @Param('productId') productId: string,
    @Body() body: unknown,
  ) { return this.cart.updateItem(customerId, productId, body); }
  @Delete(':customerId/:productId') remove(
    @Param('customerId') customerId: string,
    @Param('productId') productId: string,
  ) { return this.cart.removeItem(customerId, productId); }
  @Delete(':customerId') clear(@Param('customerId') customerId: string) {
    return this.cart.clear(customerId);
  }
}
