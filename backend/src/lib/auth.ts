import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Request, Response, NextFunction } from 'express';
import { User } from '../models';
import { logger } from './logger';
import { UnauthorizedError, ForbiddenError } from './errors';

const JWT_SECRET = process.env['JWT_SECRET'] || 'your-secret-key';
const JWT_EXPIRES_IN = process.env['JWT_EXPIRES_IN'] || '24h';

export interface AuthenticatedRequest extends Request {
  user?: any;
  requestId?: string;
}

export function generateToken(user: any): string {
  const payload = {
    userId: (user._id as any).toString(),
    email: user.email,
    roles: user.roles,
    iat: Math.floor(Date.now() / 1000),
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
}

export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided');
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    req.user = decoded;
    next();
  } catch (error) {
    logger.error({ error: (error as Error).message, requestId: req.requestId }, 'Authentication failed');
    next(new UnauthorizedError('Invalid token'));
  }
}

export function requireMinRole(minRole: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      const user = req.user!;
      
      if (!user.roles || !Array.isArray(user.roles)) {
        throw new ForbiddenError('User has no roles assigned');
      }

      const roleHierarchy = {
        'viewer': 1,
        'auditor': 2,
        'operator': 3,
        'maintainer': 4,
        'admin': 5
      };

      const userMaxRole = Math.max(...user.roles.map((role: string) => roleHierarchy[role as keyof typeof roleHierarchy] || 0));
      const requiredLevel = roleHierarchy[minRole as keyof typeof roleHierarchy] || 0;

      if (userMaxRole < requiredLevel) {
        throw new ForbiddenError(`Insufficient permissions. Required role: ${minRole}`);
      }

      next();
    } catch (error) {
      logger.error({ error: (error as Error).message, requestId: req.requestId }, 'Authorization failed');
      next(error);
    }
  };
}

export function requireRole(role: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      const user = req.user!;
      
      if (!user.roles || !Array.isArray(user.roles)) {
        throw new ForbiddenError('User has no roles assigned');
      }

      if (role === 'admin' && req.user!.roles.includes('admin')) {
        return next();
      }

      if (!user.roles.includes(role)) {
        throw new ForbiddenError(`Required role: ${role}`);
      }

      next();
    } catch (error) {
      logger.error({ error: (error as Error).message, requestId: req.requestId }, 'Role authorization failed');
      next(error);
    }
  };
}

export async function createUser(userData: {
  email: string;
  password: string;
  name: string;
  roles?: string[];
}): Promise<any> {
  const { email, password, name, roles = ['viewer'] } = userData;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error('User already exists');
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user = new User({
    email,
    password: hashedPassword,
    name,
    roles,
    status: 'active'
  });

  await user.save();
  return user;
}

export async function validateCredentials(email: string, password: string): Promise<any> {
  const user = await User.findOne({ email });
  if (!user) {
    return null;
  }

  const isValidPassword = await comparePassword(password, user.password);
  if (!isValidPassword) {
    return null;
  }

  return user;
} 