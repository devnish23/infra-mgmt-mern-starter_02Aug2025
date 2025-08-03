"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateToken = generateToken;
exports.hashPassword = hashPassword;
exports.comparePassword = comparePassword;
exports.authenticate = authenticate;
exports.requireMinRole = requireMinRole;
exports.requireRole = requireRole;
exports.createUser = createUser;
exports.validateCredentials = validateCredentials;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const models_1 = require("../models");
const logger_1 = require("./logger");
const errors_1 = require("./errors");
const JWT_SECRET = process.env['JWT_SECRET'] || 'your-secret-key';
const JWT_EXPIRES_IN = process.env['JWT_EXPIRES_IN'] || '24h';
function generateToken(user) {
    const payload = {
        userId: user._id.toString(),
        email: user.email,
        roles: user.roles,
        iat: Math.floor(Date.now() / 1000),
    };
    return jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}
async function hashPassword(password) {
    const saltRounds = 12;
    return bcryptjs_1.default.hash(password, saltRounds);
}
async function comparePassword(password, hashedPassword) {
    return bcryptjs_1.default.compare(password, hashedPassword);
}
function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new errors_1.UnauthorizedError('No token provided');
        }
        const token = authHeader.substring(7);
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (error) {
        logger_1.logger.error({ error: error.message, requestId: req.requestId }, 'Authentication failed');
        next(new errors_1.UnauthorizedError('Invalid token'));
    }
}
function requireMinRole(minRole) {
    return (req, res, next) => {
        try {
            const user = req.user;
            if (!user.roles || !Array.isArray(user.roles)) {
                throw new errors_1.ForbiddenError('User has no roles assigned');
            }
            const roleHierarchy = {
                'viewer': 1,
                'auditor': 2,
                'operator': 3,
                'maintainer': 4,
                'admin': 5
            };
            const userMaxRole = Math.max(...user.roles.map((role) => roleHierarchy[role] || 0));
            const requiredLevel = roleHierarchy[minRole] || 0;
            if (userMaxRole < requiredLevel) {
                throw new errors_1.ForbiddenError(`Insufficient permissions. Required role: ${minRole}`);
            }
            next();
        }
        catch (error) {
            logger_1.logger.error({ error: error.message, requestId: req.requestId }, 'Authorization failed');
            next(error);
        }
    };
}
function requireRole(role) {
    return (req, res, next) => {
        try {
            const user = req.user;
            if (!user.roles || !Array.isArray(user.roles)) {
                throw new errors_1.ForbiddenError('User has no roles assigned');
            }
            if (role === 'admin' && req.user.roles.includes('admin')) {
                return next();
            }
            if (!user.roles.includes(role)) {
                throw new errors_1.ForbiddenError(`Required role: ${role}`);
            }
            next();
        }
        catch (error) {
            logger_1.logger.error({ error: error.message, requestId: req.requestId }, 'Role authorization failed');
            next(error);
        }
    };
}
async function createUser(userData) {
    const { email, password, name, roles = ['viewer'] } = userData;
    const existingUser = await models_1.User.findOne({ email });
    if (existingUser) {
        throw new Error('User already exists');
    }
    const hashedPassword = await hashPassword(password);
    const user = new models_1.User({
        email,
        password: hashedPassword,
        name,
        roles,
        status: 'active'
    });
    await user.save();
    return user;
}
async function validateCredentials(email, password) {
    const user = await models_1.User.findOne({ email });
    if (!user) {
        return null;
    }
    const isValidPassword = await comparePassword(password, user.password);
    if (!isValidPassword) {
        return null;
    }
    return user;
}
//# sourceMappingURL=auth.js.map