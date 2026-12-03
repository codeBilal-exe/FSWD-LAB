import { Module } from '@nestjs/common';
import { CartModule } from './cart/cart.module';
import { CustomersModule } from './customers/customers.module';
import { OrdersModule } from './orders/orders.module';
import { ProductsModule } from './products/products.module';
import { ReviewsModule } from './reviews/reviews.module';

@Module({
  imports: [ProductsModule, CustomersModule, ReviewsModule, CartModule, OrdersModule],
})
export class AppModule {}
