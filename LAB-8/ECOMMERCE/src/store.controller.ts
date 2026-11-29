import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { StoreService } from './store.service';

@Controller()
export class StoreController {
  constructor(private readonly store: StoreService) {}

  @Get('products')
  getProducts() {
    return this.store.getAll('products');
  }

  @Get('products/:id')
  getProduct(@Param('id') id: string) {
    return this.store.getOne('products', id);
  }

  @Get(':resource(customers|reviews|orders)')
  getRecords(@Param('resource') resource: string) {
    return this.store.getAll(resource);
  }

  @Get(':resource(customers|reviews|orders)/:id')
  getRecord(@Param('resource') resource: string, @Param('id') id: string) {
    return this.store.getOne(resource, id);
  }

  @Post(':resource(products|customers|reviews|orders)')
  createRecord(@Param('resource') resource: string, @Body() body: unknown) {
    return this.store.create(resource, body);
  }

  @Put(':resource(products|customers|reviews|orders)/:id')
  replaceRecord(
    @Param('resource') resource: string,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    return this.store.update(resource, id, body);
  }

  @Patch(':resource(products|customers|reviews|orders)/:id')
  updateRecord(
    @Param('resource') resource: string,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    return this.store.update(resource, id, body);
  }

  @Delete(':resource(products|customers|reviews|orders)/:id')
  deleteRecord(@Param('resource') resource: string, @Param('id') id: string) {
    return this.store.delete(resource, id);
  }

  @Get('cart/:customerId')
  getCart(@Param('customerId') customerId: string) {
    return this.store.getCart(customerId);
  }

  @Post('cart/:customerId')
  addToCart(@Param('customerId') customerId: string, @Body() body: unknown) {
    return this.store.addToCart(customerId, body);
  }

  @Patch('cart/:customerId/:productId')
  updateCartItem(
    @Param('customerId') customerId: string,
    @Param('productId') productId: string,
    @Body() body: unknown,
  ) {
    return this.store.updateCartItem(customerId, productId, body);
  }

  @Delete('cart/:customerId/:productId')
  removeCartItem(
    @Param('customerId') customerId: string,
    @Param('productId') productId: string,
  ) {
    return this.store.removeCartItem(customerId, productId);
  }

  @Delete('cart/:customerId')
  clearCart(@Param('customerId') customerId: string) {
    return this.store.clearCart(customerId);
  }
}
