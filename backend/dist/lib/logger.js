"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logRequest = exports.createLogger = exports.logger = void 0;
const pino_1 = __importDefault(require("pino"));
const logLevel = process.env['LOG_LEVEL'] || 'info';
const loggerOptions = {
    level: logLevel,
    base: {
        env: process.env['NODE_ENV'] || 'development',
    },
};
if (process.env['NODE_ENV'] !== 'test') {
    loggerOptions.transport = {
        target: 'pino-pretty',
        options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
        },
    };
}
exports.logger = (0, pino_1.default)(loggerOptions);
const createLogger = (context) => {
    return exports.logger.child(context);
};
exports.createLogger = createLogger;
const logRequest = (req, _res, next) => {
    const requestId = req.headers['x-request-id'] || req.id || `req-${Date.now()}`;
    req.requestId = requestId;
    req.log = (0, exports.createLogger)({
        component: 'http',
        requestId,
    });
    next();
};
exports.logRequest = logRequest;
//# sourceMappingURL=logger.js.map