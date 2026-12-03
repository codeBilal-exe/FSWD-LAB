import { Module } from '@nestjs/common';
import { StoreModule } from '../store/store.module';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';

@Module({ imports: [StoreModule], controllers: [CustomersController], providers: [CustomersService] })
export class CustomersModule {}
