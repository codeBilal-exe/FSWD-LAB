import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { PositiveIdPipe } from '../common/pipes/positive-id.pipe';
import { Public } from '../common/public.decorator';
import { Role } from '../common/roles';
import { Roles } from '../common/roles.decorator';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Public()
  @Get()
  findAll() {
    return this.products.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', PositiveIdPipe) id: number) {
    return this.products.findOne(id);
  }

  @Roles(Role.ADMIN)
  @Post()
  create(@Body() body: CreateProductDto) {
    return this.products.create(body);
  }

  @Roles(Role.ADMIN)
  @Patch(':id')
  update(@Param('id', PositiveIdPipe) id: number, @Body() body: UpdateProductDto) {
    return this.products.update(id, body);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id', PositiveIdPipe) id: number) {
    return this.products.remove(id);
  }
}
