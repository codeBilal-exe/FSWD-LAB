import { Injectable } from '@nestjs/common';
import { StoredUser } from '../auth/auth.types';
import { StoreService } from '../store/store.service';

@Injectable()
export class UsersService {
  constructor(private readonly store: StoreService) {}
  findByEmail(email: string): StoredUser | undefined { return this.store.findUserByEmail(email); }
  create(name: string, email: string, passwordHash: string, passwordSalt: string, role: 'admin' | 'customer') {
    return this.store.addUser(name, email, passwordHash, passwordSalt, role);
  }
}
