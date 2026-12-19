
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { UserRole } from '../models/user.model.js';

// Only these roles are allowed
const validRoles: UserRole[] = [
    'ADMIN',
    'PROJECT_MANAGER',
    'USER'
];

// Authentication middleware
export const authenticateUser = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {

    // 1. Get Authorization header
    const authHeader = req.headers.authorization;

    // 2. Check whether token exists
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
            message: 'Access denied. Token is required.'
        });
        return;
    }

    // 3. Extract token
    const token = authHeader.split(' ')[1];

    // 4. Get JWT secret
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        res.status(500).json({
            message: 'JWT secret is not configured'
        });
        return;
    }

    // 5. Verify JWT
    let decoded;

    try {
        decoded = jwt.verify(token, secret);
    } catch (error) {
        res.status(401).json({
            message: 'Invalid or expired token'
        });
        return;
    }

    // 6. Validate userId in token payload
    if (
        typeof decoded === 'string' ||
        typeof decoded.userId !== 'string' ||
        !decoded.userId.trim()
    ) {
        res.status(401).json({
            message: 'Invalid token payload'
        });
        return;
    }

    // 7. Fetch latest user details from MongoDB
    try {
        const user = await User.findById(decoded.userId)
            .select('_id role isActive');

        // Check whether user exists
        if (!user) {
            res.status(401).json({
                message: 'User no longer exists'
            });
            return;
        }

        // 8. Check whether account is active
        // Existing accounts without isActive are treated as active.
        if (user.isActive === false) {
            res.status(403).json({
                message: 'Your account has been deactivated. Contact administrator.'
            });
            return;
        }

        // 9. Validate current database role
        if (!validRoles.includes(user.role)) {
            res.status(403).json({
                message: 'Invalid user role'
            });
            return;
        }

        // 10. Attach current user details to request
        req.user = {
            userId: user._id.toString(),
            role: user.role
        };

        // 11. Allow request to continue
        next();

    } catch (error) {
        console.error('Authentication middleware error:', error);

        res.status(500).json({
            message: 'Server error during authentication'
        });
    }
};
