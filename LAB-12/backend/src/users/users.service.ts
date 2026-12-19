import { ConflictException, Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthUser } from '../common/models';
import { Role } from '../common/roles';
import { CustomerEntity } from '../database/entities/customer.entity';
import { UserEntity } from '../database/entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  // Never send password_hash / password_salt in HTTP responses.
  toAuthUser(user: UserEntity): AuthUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      customerId: user.customerId,
    };
  }

  findByEmail(email: string): Promise<UserEntity | null> {
    return this.users.findOneBy({ email: email.trim().toLowerCase() });
  }

  findById(id: number): Promise<UserEntity | null> {
    return this.users.findOneBy({ id });
  }

  async createAccount(
    name: string,
    email: string,
    passwordHash: string,
    passwordSalt: string,
    role: Role,
  ): Promise<UserEntity> {
    const normalizedEmail = email.trim().toLowerCase();
    if (await this.findByEmail(normalizedEmail)) {
      throw new ConflictException('An account with this email already exists.');
    }

    try {
      // A customer account always gets its customers row in the same transaction.
      return await this.dataSource.transaction(async (manager) => {
        let customerId: number | null = null;
        if (role === Role.CUSTOMER) {
          const customer = await manager.save(
            manager.create(CustomerEntity, { name, email: normalizedEmail }),
          );
          customerId = customer.id;
        }
        return manager.save(
          manager.create(UserEntity, {
            name,
            email: normalizedEmail,
            role,
            customerId,
            passwordHash,
            passwordSalt,
          }),
        );
      });
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ConflictException('An account with this email already exists.');
      }
      throw error;
    }
  }
}

export function isPostgresUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const driverError = (error as { driverError?: { code?: string } }).driverError;
  return driverError?.code === '23505';
}
