
import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import MasterDataDefinition from '../models/masterDataDefinition.model.js';

export const authorizeCollectionAccess = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                message: 'Authentication required'
            });
            return;
        }

        const id = req.params.id;

        if (
            typeof id !== 'string' ||
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            res.status(400).json({
                message: 'Invalid collection ID'
            });
            return;
        }

        const collection = await MasterDataDefinition.findById(id);

        if (!collection) {
            res.status(404).json({
                message: 'Collection not found'
            });
            return;
        }

        // ADMIN and PROJECT_MANAGER can access every collection.
        if (
            req.user.role === 'ADMIN' ||
            req.user.role === 'PROJECT_MANAGER'
        ) {
            next();
            return;
        }

        const userId = new mongoose.Types.ObjectId(
            req.user.userId
        );

        // Check whether this particular user was assigned.
        const hasUserAccess = (
            collection.allowedUsers ?? []
        ).some(
            allowedUser =>
                allowedUser.toString() === userId.toString()
        );

        // Check whether the user's role was assigned.
        const hasRoleAccess = (
            collection.allowedRoles ?? []
        ).includes(req.user.role);

        if (!hasUserAccess && !hasRoleAccess) {
            res.status(403).json({
                message: 'You do not have access to this collection'
            });
            return;
        }

        next();

    } catch (error) {
        console.error('Collection access error:', error);

        res.status(500).json({
            message: 'Error checking collection permissions'
        });
    }
};
