import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Get() findAll() { return this.orders.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.orders.findOne(id); }
  @Post() create(@Body() body: unknown) { return this.orders.create(body); }
  @Put(':id') replace(@Param('id') id: string, @Body() body: unknown) { return this.orders.update(id, body); }
  @Patch(':id') update(@Param('id') id: string, @Body() body: unknown) { return this.orders.update(id, body); }
  @Delete(':id') remove(@Param('id') id: string) { return this.orders.remove(id); }
}
