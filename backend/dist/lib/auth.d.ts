import { Request, Response, NextFunction } from 'express';
export interface AuthenticatedRequest extends Request {
    user?: any;
    requestId?: string;
}
export declare function generateToken(user: any): string;
export declare function hashPassword(password: string): Promise<string>;
export declare function comparePassword(password: string, hashedPassword: string): Promise<boolean>;
export declare function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
export declare function requireMinRole(minRole: string): (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare function requireRole(role: string): (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare function createUser(userData: {
    email: string;
    password: string;
    name: string;
    roles?: string[];
}): Promise<any>;
export declare function validateCredentials(email: string, password: string): Promise<any>;
//# sourceMappingURL=auth.d.ts.map