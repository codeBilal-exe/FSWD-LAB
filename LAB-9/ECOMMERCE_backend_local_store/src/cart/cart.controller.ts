import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { CurrentUser, Roles } from '../auth/auth.decorators';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartService } from './cart.service';

@Controller('cart')
@Roles('customer')
export class CartController {
  constructor(private readonly cart: CartService) {}
  @Get('me')
  find(@CurrentUser() user: AuthUser) { return this.cart.findForUser(user); }
  @Post('me/items')
  add(@CurrentUser() user: AuthUser, @Body() body: AddCartItemDto) {
    return this.cart.addItem(user, body.productId, body.quantity);
  }
  @Patch('me/items/:productId')
  update(
    @CurrentUser() user: AuthUser,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() body: UpdateCartItemDto,
  ) { return this.cart.updateItem(user, productId, body.quantity); }
  @Delete('me/items/:productId')
  remove(
    @CurrentUser() user: AuthUser,
    @Param('productId', ParseIntPipe) productId: number,
  ) { return this.cart.removeItem(user, productId); }
}
