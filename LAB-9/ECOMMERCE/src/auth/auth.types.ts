export type Role = 'admin' | 'customer';

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
  customerId: number | null;
};

export type StoredUser = AuthUser & {
  passwordHash: string;
  passwordSalt: string;
};
