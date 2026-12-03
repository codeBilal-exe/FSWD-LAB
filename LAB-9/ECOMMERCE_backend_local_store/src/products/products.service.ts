import { Injectable } from '@nestjs/common';
import { ProductDto, UpdateProductDto } from '../store/store.dto';
import { StoreService } from '../store/store.service';

@Injectable()
export class ProductsService {
  constructor(private readonly store: StoreService) {}
  findAll() { return this.store.getProducts(); }
  findOne(id: number) { return this.store.getProduct(id); }
  create(input: ProductDto) { return this.store.createProduct(input); }
  update(id: number, input: UpdateProductDto) { return this.store.updateProduct(id, input); }
  remove(id: number) { return this.store.deleteProduct(id); }
}
