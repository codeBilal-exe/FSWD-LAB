import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { CustomersService } from './customers.service';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}
  @Get() findAll() { return this.customers.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.customers.findOne(id); }
  @Post() create(@Body() body: unknown) { return this.customers.create(body); }
  @Put(':id') replace(@Param('id') id: string, @Body() body: unknown) { return this.customers.update(id, body); }
  @Patch(':id') update(@Param('id') id: string, @Body() body: unknown) { return this.customers.update(id, body); }
  @Delete(':id') remove(@Param('id') id: string) { return this.customers.remove(id); }
}
