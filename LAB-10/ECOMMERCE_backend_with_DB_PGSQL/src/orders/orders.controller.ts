import { Controller, Get, Param, Post, Req } from '@nestjs/common';
import { AuthenticatedRequest } from '../common/http-request';
import { PositiveIdPipe } from '../common/pipes/positive-id.pipe';
import { Role } from '../common/roles';
import { Roles } from '../common/roles.decorator';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Roles(Role.CUSTOMER)
  @Post()
  checkout(@Req() req: AuthenticatedRequest) {
    return this.orders.checkout(req.currentUser!);
  }

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.orders.findAll(req.currentUser!);
  }

  @Get(':id')
  findOne(@Req() req: AuthenticatedRequest, @Param('id', PositiveIdPipe) id: number) {
    return this.orders.findOne(req.currentUser!, id);
  }
}
