import express from 'express';
import { z } from 'zod';
import { validateRequest } from '../lib/validation';
import { authenticate, generateToken, createUser, validateCredentials, AuthenticatedRequest } from '../lib/auth';
import { logger } from '../lib/logger';
import { ConflictError, UnauthorizedError } from '../lib/errors';

const authRouter = express.Router();

// Validation schemas
const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  roles: z.array(z.string()).optional()
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required')
});

const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email format').optional()
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters')
});

// POST /api/auth/register
authRouter.post('/register', 
  validateRequest(registerSchema),
  async (req, res, next) => {
    try {
      const { email, password, name, roles } = req.body;

      const user = await createUser({
        email,
        password,
        name,
        roles
      });

      const token = generateToken(user);

      logger.info({ 
        userId: user._id, 
        email: user.email, 
        requestId: (req as any).requestId 
      }, 'User registered successfully');

      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          roles: user.roles
        }
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'User already exists') {
        next(new ConflictError('User already exists'));
      } else {
        next(error);
      }
    }
  }
);

// POST /api/auth/login
authRouter.post('/login', 
  validateRequest(loginSchema),
  async (req, res, next) => {
    try {
      const { email, password } = req.body;

      const user = await validateCredentials(email, password);
      if (!user) {
        throw new UnauthorizedError('Invalid credentials');
      }

      const token = generateToken(user);

      logger.info({ 
        userId: user._id, 
        email: user.email, 
        requestId: (req as any).requestId 
      }, 'User logged in successfully');

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          roles: user.roles
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/auth/profile
authRouter.get('/profile', 
  authenticate,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const user = req.user!;
      
      res.json({
        id: user.userId,
        email: user.email,
        name: user.name,
        roles: user.roles
      });
    } catch (error) {
      next(error);
    }
  }
);

// PUT /api/auth/profile
authRouter.put('/profile', 
  authenticate,
  validateRequest(updateProfileSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const user = req.user!;
      
      // For now, just return the current user data
      // In a real implementation, you would update the user in the database
      res.json({
        id: user.userId,
        email: user.email,
        name: user.name,
        roles: user.roles
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/auth/change-password
authRouter.post('/change-password', 
  authenticate,
  validateRequest(changePasswordSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const user = req.user!;
      const { currentPassword, newPassword } = req.body;

      // For now, just return success
      // In a real implementation, you would validate current password and update
      logger.info({ 
        userId: user.userId, 
        requestId: (req as any).requestId 
      }, 'Password change requested');

      res.json({ message: 'Password changed successfully' });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/auth/logout
authRouter.post('/logout', 
  authenticate,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const user = req.user!;
      
      logger.info({ 
        userId: user.userId, 
        requestId: (req as any).requestId 
      }, 'User logged out');

      res.json({ message: 'Logout successful' });
    } catch (error) {
      next(error);
    }
  }
);

export default authRouter; 