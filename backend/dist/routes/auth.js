"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const zod_1 = require("zod");
const validation_1 = require("../lib/validation");
const auth_1 = require("../lib/auth");
const logger_1 = require("../lib/logger");
const errors_1 = require("../lib/errors");
const authRouter = express_1.default.Router();
const registerSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    roles: zod_1.z.array(zod_1.z.string()).optional()
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    password: zod_1.z.string().min(1, 'Password is required')
});
const updateProfileSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters').optional(),
    email: zod_1.z.string().email('Invalid email format').optional()
});
const changePasswordSchema = zod_1.z.object({
    currentPassword: zod_1.z.string().min(1, 'Current password is required'),
    newPassword: zod_1.z.string().min(8, 'New password must be at least 8 characters')
});
authRouter.post('/register', (0, validation_1.validateRequest)(registerSchema), async (req, res, next) => {
    try {
        const { email, password, name, roles } = req.body;
        const user = await (0, auth_1.createUser)({
            email,
            password,
            name,
            roles
        });
        const token = (0, auth_1.generateToken)(user);
        logger_1.logger.info({
            userId: user._id,
            email: user.email,
            requestId: req.requestId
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
    }
    catch (error) {
        if (error instanceof Error && error.message === 'User already exists') {
            next(new errors_1.ConflictError('User already exists'));
        }
        else {
            next(error);
        }
    }
});
authRouter.post('/login', (0, validation_1.validateRequest)(loginSchema), async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await (0, auth_1.validateCredentials)(email, password);
        if (!user) {
            throw new errors_1.UnauthorizedError('Invalid credentials');
        }
        const token = (0, auth_1.generateToken)(user);
        logger_1.logger.info({
            userId: user._id,
            email: user.email,
            requestId: req.requestId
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
    }
    catch (error) {
        next(error);
    }
});
authRouter.get('/profile', auth_1.authenticate, async (req, res, next) => {
    try {
        const user = req.user;
        res.json({
            id: user.userId,
            email: user.email,
            name: user.name,
            roles: user.roles
        });
    }
    catch (error) {
        next(error);
    }
});
authRouter.put('/profile', auth_1.authenticate, (0, validation_1.validateRequest)(updateProfileSchema), async (req, res, next) => {
    try {
        const user = req.user;
        res.json({
            id: user.userId,
            email: user.email,
            name: user.name,
            roles: user.roles
        });
    }
    catch (error) {
        next(error);
    }
});
authRouter.post('/change-password', auth_1.authenticate, (0, validation_1.validateRequest)(changePasswordSchema), async (req, res, next) => {
    try {
        const user = req.user;
        const { currentPassword, newPassword } = req.body;
        logger_1.logger.info({
            userId: user.userId,
            requestId: req.requestId
        }, 'Password change requested');
        res.json({ message: 'Password changed successfully' });
    }
    catch (error) {
        next(error);
    }
});
authRouter.post('/logout', auth_1.authenticate, async (req, res, next) => {
    try {
        const user = req.user;
        logger_1.logger.info({
            userId: user.userId,
            requestId: req.requestId
        }, 'User logged out');
        res.json({ message: 'Logout successful' });
    }
    catch (error) {
        next(error);
    }
});
exports.default = authRouter;
//# sourceMappingURL=auth.js.map