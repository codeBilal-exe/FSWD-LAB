import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { Public, Roles } from '../auth/auth.decorators';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}
  @Public()
  @Get()
  findAll() { return this.products.findAll(); }
  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.products.findOne(id); }
  @Roles('admin')
  @Post()
  create(@Body() body: CreateProductDto) { return this.products.create(body); }
  @Roles('admin')
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateProductDto) {
    return this.products.update(id, body);
  }
  @Roles('admin')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) { return this.products.remove(id); }
}
