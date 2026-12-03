import { Role } from './roles';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  customerId: number | null;
}

export interface TokenClaims {
  sub: number;
  email: string;
  iat?: number;
  exp: number;
}
