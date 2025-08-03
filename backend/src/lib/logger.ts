import pino from 'pino';

const logLevel = process.env['LOG_LEVEL'] || 'info';

const loggerOptions: any = {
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

export const logger = pino(loggerOptions);

export interface LogContext {
  component: string;
  jobId?: string;
  projectId?: string;
  applicationId?: string;
  requestId?: string;
}

export const createLogger = (context: LogContext) => {
  return logger.child(context);
};

export const logRequest = (req: any, _res: any, next: any) => {
  const requestId = req.headers['x-request-id'] || req.id || `req-${Date.now()}`;
  req.requestId = requestId;
  req.log = createLogger({
    component: 'http',
    requestId,
  });
  next();
}; 