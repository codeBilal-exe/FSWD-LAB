import { Controller, Get } from '@nestjs/common';
import { Roles } from '../auth/auth.decorators';
import { CustomersService } from './customers.service';

@Controller('customers')
@Roles('admin')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}
  @Get()
  findAll() { return this.customers.findAll(); }
}
