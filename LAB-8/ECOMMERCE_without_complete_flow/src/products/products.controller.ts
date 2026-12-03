import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}
  @Get() findAll() { return this.products.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.products.findOne(id); }
  @Post() create(@Body() body: unknown) { return this.products.create(body); }
  @Put(':id') replace(@Param('id') id: string, @Body() body: unknown) { return this.products.update(id, body); }
  @Patch(':id') update(@Param('id') id: string, @Body() body: unknown) { return this.products.update(id, body); }
  @Delete(':id') remove(@Param('id') id: string) { return this.products.remove(id); }
}
