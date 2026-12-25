import { Body, Controller, Delete, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { AuthenticatedRequest } from '../common/http-request';
import { PositiveIdPipe } from '../common/pipes/positive-id.pipe';
import { Role } from '../common/roles';
import { Roles } from '../common/roles.decorator';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Controller('cart')
@Roles(Role.CUSTOMER)
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get('me')
  getCart(@Req() req: AuthenticatedRequest) {
    return this.cart.getCart(req.currentUser!);
  }

  @Post('me/items')
  addItem(@Req() req: AuthenticatedRequest, @Body() body: AddCartItemDto) {
    return this.cart.addItem(req.currentUser!, body.productId, body.quantity);
  }

  @Patch('me/items/:productId')
  updateItem(
    @Req() req: AuthenticatedRequest,
    @Param('productId', PositiveIdPipe) productId: number,
    @Body() body: UpdateCartItemDto,
  ) {
    return this.cart.updateItem(req.currentUser!, productId, body.quantity);
  }

  @Delete('me/items/:productId')
  removeItem(
    @Req() req: AuthenticatedRequest,
    @Param('productId', PositiveIdPipe) productId: number,
  ) {
    return this.cart.removeItem(req.currentUser!, productId);
  }
}
