import {
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { AuthUser, StoredUser } from './auth.types';
import { StoreService } from '../store/store.service';

type TokenPayload = { sub: number; email: string; exp: number };

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly secret = process.env.JWT_SECRET || 'local-development-secret-change-me';
  private readonly lifetime = Number(process.env.JWT_EXPIRES_IN_SECONDS) || 3600;

  constructor(private readonly store: StoreService) {}

  async onModuleInit() {
    const email = (process.env.ADMIN_EMAIL || 'admin@frostline.local').toLowerCase();
    if (!this.store.findUserByEmail(email)) {
      const password = process.env.ADMIN_PASSWORD || 'Admin123!';
      const { hash, salt } = await this.hashPassword(password);
      this.store.addUser('Store Admin', email, hash, salt, 'admin');
    }
  }

  async register(name: string, email: string, password: string) {
    const { hash, salt } = await this.hashPassword(password);
    const user = this.store.addUser(name, email, hash, salt, 'customer');
    return this.issueToken(user);
  }

  async login(email: string, password: string) {
    const user = this.store.findUserByEmail(email.toLowerCase());
    if (!user || !(await this.passwordMatches(password, user))) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }
    return this.issueToken(user);
  }

  async verifyToken(token: string): Promise<AuthUser> {
    const [header, payload, signature, extra] = token.split('.');
    if (!header || !payload || !signature || extra) {
      throw new UnauthorizedException('Access token is invalid.');
    }
    const expected = this.sign(`${header}.${payload}`);
    const actualBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (
      actualBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(actualBuffer, expectedBuffer)
    ) {
      throw new UnauthorizedException('Access token is invalid.');
    }

    let claims: TokenPayload;
    try {
      claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as TokenPayload;
    } catch {
      throw new UnauthorizedException('Access token is invalid.');
    }
    if (!Number.isInteger(claims.sub) || claims.exp <= Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Access token has expired.');
    }
    const user = this.store.findUserByEmail(claims.email);
    if (!user || user.id !== claims.sub) {
      throw new UnauthorizedException('Account is no longer available.');
    }
    return this.publicUser(user);
  }

  private async issueToken(user: StoredUser) {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({
      sub: user.id, email: user.email, iat: now, exp: now + this.lifetime,
    })).toString('base64url');
    const token = `${header}.${payload}.${this.sign(`${header}.${payload}`)}`;
    return { accessToken: token, tokenType: 'Bearer', expiresIn: this.lifetime, user: this.publicUser(user) };
  }

  private publicUser(user: StoredUser): AuthUser {
    return {
      id: user.id, name: user.name, email: user.email,
      role: user.role, customerId: user.customerId,
    };
  }

  private sign(value: string) {
    return createHmac('sha256', this.secret).update(value).digest('base64url');
  }

  private hashPassword(password: string) {
    const salt = randomBytes(16).toString('hex');
    return new Promise<{ hash: string; salt: string }>((resolve, reject) => {
      scrypt(password, salt, 64, (error, key) => {
        if (error) return reject(error);
        resolve({ hash: key.toString('hex'), salt });
      });
    });
  }

  private passwordMatches(password: string, user: StoredUser) {
    return new Promise<boolean>((resolve, reject) => {
      scrypt(password, user.passwordSalt, 64, (error, key) => {
        if (error) return reject(error);
        const actual = Buffer.from(user.passwordHash, 'hex');
        resolve(actual.length === key.length && timingSafeEqual(actual, key));
      });
    });
  }
}
