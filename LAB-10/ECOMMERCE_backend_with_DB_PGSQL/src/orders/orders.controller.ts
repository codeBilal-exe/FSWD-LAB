import { Body, Controller, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { AuthenticatedRequest } from '../common/http-request';
import { PositiveIdPipe } from '../common/pipes/positive-id.pipe';
import { Role } from '../common/roles';
import { Roles } from '../common/roles.decorator';
import { OrdersService } from './orders.service';
import { CheckoutDto } from './dto/checkout.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Roles(Role.CUSTOMER)
  @Post()
  checkout(@Req() req: AuthenticatedRequest, @Body() body: CheckoutDto) {
    return this.orders.checkout(req.currentUser!, body);
  }

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.orders.findAll(req.currentUser!);
  }

  @Get(':id')
  findOne(@Req() req: AuthenticatedRequest, @Param('id', PositiveIdPipe) id: number) {
    return this.orders.findOne(req.currentUser!, id);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/status')
  updateStatus(
    @Req() req: AuthenticatedRequest,
    @Param('id', PositiveIdPipe) id: number,
    @Body() body: UpdateOrderStatusDto,
  ) {
    return this.orders.updateStatus(id, body.status, req.currentUser!);
  }
}
