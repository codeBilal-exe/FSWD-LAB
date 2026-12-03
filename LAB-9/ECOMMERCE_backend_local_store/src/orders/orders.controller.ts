import { Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { CurrentUser, Roles } from '../auth/auth.decorators';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Roles('customer')
  @Post()
  checkout(@CurrentUser() user: AuthUser) { return this.orders.checkout(user); }
  @Get()
  findAll(@CurrentUser() user: AuthUser) { return this.orders.findAll(user); }
  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.orders.findOne(user, id);
  }
}
