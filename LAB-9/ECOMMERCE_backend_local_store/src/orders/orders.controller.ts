import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { CurrentUser, Roles } from '../auth/auth.decorators';
import { OrdersService } from './orders.service';
import { CheckoutDto } from './dto/checkout.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Roles('customer')
  @Post()
  checkout(@CurrentUser() user: AuthUser, @Body() body: CheckoutDto) { return this.orders.checkout(user, body); }
  @Get()
  findAll(@CurrentUser() user: AuthUser) { return this.orders.findAll(user); }
  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.orders.findOne(user, id);
  }
  @Roles('admin')
  @Patch(':id/status')
  updateStatus(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number, @Body() body: UpdateOrderStatusDto) {
    return this.orders.updateStatus(user, id, body.status);
  }
}
