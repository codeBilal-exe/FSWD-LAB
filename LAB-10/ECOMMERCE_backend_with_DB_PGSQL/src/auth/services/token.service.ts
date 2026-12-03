import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { TokenClaims } from '../../common/models';

@Injectable()
export class TokenService {
  private readonly secret = process.env.JWT_SECRET || 'local-development-secret-change-me';
  readonly lifetime = Number(process.env.JWT_EXPIRES_IN_SECONDS) || 3600;
  private readonly revokedTokens = new Set<string>();

  sign(userId: number, email: string): string {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(
      JSON.stringify({ sub: userId, email, iat: now, exp: now + this.lifetime }),
    ).toString('base64url');
    return `${header}.${payload}.${this.signature(`${header}.${payload}`)}`;
  }

  verify(token: string): TokenClaims {
    if (this.revokedTokens.has(token)) {
      throw new UnauthorizedException('Access token has been revoked.');
    }
    const [header, payload, signature, extra] = token.split('.');
    if (!header || !payload || !signature || extra) {
      throw new UnauthorizedException('Access token is invalid.');
    }
    const expected = Buffer.from(this.signature(`${header}.${payload}`));
    const actual = Buffer.from(signature);
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      throw new UnauthorizedException('Access token is invalid.');
    }

    let claims: TokenClaims;
    try {
      claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as TokenClaims;
    } catch {
      throw new UnauthorizedException('Access token is invalid.');
    }
    if (!Number.isInteger(claims.sub) || claims.exp <= Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Access token has expired.');
    }
    return claims;
  }

  revoke(token: string): void {
    this.revokedTokens.add(token);
  }

  isRevoked(token: string): boolean {
    return this.revokedTokens.has(token);
  }

  private signature(value: string): string {
    return createHmac('sha256', this.secret).update(value).digest('base64url');
  }
}
