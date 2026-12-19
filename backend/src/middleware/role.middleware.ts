import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../models/user.model.js';

export const authorizeRoles = (...allowedRoles: UserRole[]) => {

    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {

        // Check whether the user is authenticated
        if (!req.user) {
            res.status(401).json({
                message: 'Authentication required'
            });
            return;
        }

        // Check whether the user's role is allowed
        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                message: 'You do not have permission to perform this action'
            });
            return;
        }

        // Allow the request to continue
        next();
    };
};