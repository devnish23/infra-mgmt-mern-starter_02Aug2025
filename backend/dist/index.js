"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const mongoose_1 = __importDefault(require("mongoose"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const logger_1 = require("./lib/logger");
const errors_1 = require("./lib/errors");
const worker_1 = require("./jobs/worker");
const queue_1 = require("./lib/queue");
const projects_1 = __importDefault(require("./routes/projects"));
const applications_1 = __importDefault(require("./routes/applications"));
const ingest_1 = __importDefault(require("./routes/ingest"));
const auth_1 = __importDefault(require("./routes/auth"));
const jobs_1 = __importDefault(require("./routes/jobs"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const hardening_1 = __importDefault(require("./routes/hardening"));
const scanning_1 = __importDefault(require("./routes/scanning"));
const app = (0, express_1.default)();
const PORT = process.env['PORT'] || 4000;
const MONGODB_URI = process.env['MONGODB_URI'] || 'mongodb://localhost:27017/infra-mgmt';
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env['FRONTEND_URL'] || 'http://localhost:3000',
    credentials: true,
}));
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
app.use(logger_1.logRequest);
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        requestId: req.requestId
    });
});
app.use('/api/auth', auth_1.default);
app.use('/api/projects', projects_1.default);
app.use('/api/applications', applications_1.default);
app.use('/api/ingest', ingest_1.default);
app.use('/api/jobs', jobs_1.default);
app.use('/api/dashboard', dashboard_1.default);
app.use('/api/hardening', hardening_1.default);
app.use('/api/scanning', scanning_1.default);
app.use(errors_1.errorHandler);
async function connectDB() {
    try {
        await mongoose_1.default.connect(MONGODB_URI);
        logger_1.logger.info('Connected to MongoDB');
    }
    catch (error) {
        logger_1.logger.error({ error }, 'Failed to connect to MongoDB');
        process.exit(1);
    }
}
process.on('SIGINT', async () => {
    logger_1.logger.info('Received SIGINT, shutting down gracefully');
    await (0, queue_1.gracefulShutdown)();
    await mongoose_1.default.connection.close();
    process.exit(0);
});
process.on('SIGTERM', async () => {
    logger_1.logger.info('Received SIGTERM, shutting down gracefully');
    await (0, queue_1.gracefulShutdown)();
    await mongoose_1.default.connection.close();
    process.exit(0);
});
async function startServer() {
    await connectDB();
    (0, worker_1.initializeWorkers)();
    app.listen(PORT, () => {
        logger_1.logger.info({ port: PORT }, 'Server started');
    });
}
if (require.main === module) {
    startServer().catch((error) => {
        logger_1.logger.error({ error }, 'Failed to start server');
        process.exit(1);
    });
}
exports.default = app;
//# sourceMappingURL=index.js.map