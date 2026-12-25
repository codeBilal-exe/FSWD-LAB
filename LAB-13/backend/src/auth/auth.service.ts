import { Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { AuthUser } from '../common/models';
import { Role } from '../common/roles';
import { UserEntity } from '../database/entities/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { PasswordService } from './services/password.service';
import { TokenService } from './services/token.service';

export interface AuthResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: AuthUser;
}

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly users: UsersService,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
  ) {}

  // Creates the store admin from ADMIN_EMAIL / ADMIN_PASSWORD when it does not exist yet.
  async onModuleInit(): Promise<void> {
    const email = (process.env.ADMIN_EMAIL || 'admin@frostline.local').toLowerCase();
    if (await this.users.findByEmail(email)) return;
    const { hash, salt } = await this.passwords.hash(process.env.ADMIN_PASSWORD || 'Admin123!');
    await this.users.createAccount('Store Admin', email, hash, salt, Role.ADMIN);
  }

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const { hash, salt } = await this.passwords.hash(dto.password);
    const user = await this.users.createAccount(dto.name, dto.email, hash, salt, Role.CUSTOMER);
    return this.issueToken(user);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.users.findByEmail(dto.email);
    if (!user || !(await this.passwords.matches(dto.password, user.passwordHash, user.passwordSalt))) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }
    return this.issueToken(user);
  }

  async verifyToken(token: string): Promise<AuthUser> {
    const claims = this.tokens.verify(token);
    const user = await this.users.findByEmail(claims.email);
    if (!user || user.id !== claims.sub) {
      throw new UnauthorizedException('Account is no longer available.');
    }
    return this.users.toAuthUser(user);
  }

  logout(token: string): { message: string } {
    this.tokens.revoke(token);
    return { message: 'Logged out successfully.' };
  }

  private issueToken(user: UserEntity): AuthResponse {
    return {
      accessToken: this.tokens.sign(user.id, user.email),
      tokenType: 'Bearer',
      expiresIn: this.tokens.lifetime,
      user: this.users.toAuthUser(user),
    };
  }
}
