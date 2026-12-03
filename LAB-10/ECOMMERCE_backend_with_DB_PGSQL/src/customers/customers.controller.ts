import { Controller, Get } from '@nestjs/common';
import { Role } from '../common/roles';
import { Roles } from '../common/roles.decorator';
import { CustomersService } from './customers.service';

@Controller('customers')
@Roles(Role.ADMIN)
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  findAll() {
    return this.customers.findAll();
  }
}
