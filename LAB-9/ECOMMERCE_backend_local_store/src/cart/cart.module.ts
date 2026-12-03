import { Module } from '@nestjs/common';
import { StoreModule } from '../store/store.module';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';

@Module({ imports: [StoreModule], controllers: [CartController], providers: [CartService] })
export class CartModule {}
