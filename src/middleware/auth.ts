import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../config/supabase';
import { User } from '../types';

const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const token = authHeader.replace('Bearer ', '');

    // Verify token with Supabase
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      res.status(401).json({ error: 'Invalid token' });
      return;
    }

    // Attach user to request
    req.user = {
      id: user.id,
      // email: user.email!,
      // password: '',
      // name: userData?.name || user.user_metadata?.name || 'User',
      // created_at: new Date(user.created_at),
      // updated_at: new Date(user.updated_at || user.created_at),
    } as User;

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
};

export default authMiddleware;
