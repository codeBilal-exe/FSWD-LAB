import { Request } from 'express';
import { AuthUser } from './models';

export interface AuthenticatedRequest extends Request {
  currentUser?: AuthUser;
  accessToken?: string;
  requestId?: string;
}
