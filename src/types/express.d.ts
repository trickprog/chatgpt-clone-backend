import { Request } from 'express';
import { User } from './index';

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}
