
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import User, { UserRole } from '../models/user.model.js';

const validRoles: UserRole[] = [
    'ADMIN',
    'PROJECT_MANAGER',
    'USER'
];

// GET all users
export const getAllUsers = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: users.length,
            users
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            message: 'Error fetching users'
        });
    }
};

// GET user by ID
export const getUserById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;

        if (
            typeof id !== 'string' ||
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            res.status(400).json({ message: 'Invalid user ID' });
            return;
        }

        const user = await User.findById(id).select('-password');

        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        res.status(200).json(user);
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            message: 'Error fetching user'
        });
    }
};

// UPDATE user role
export const updateUserRole = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;
        const { role } = req.body;

        if (
            typeof id !== 'string' ||
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            res.status(400).json({ message: 'Invalid user ID' });
            return;
        }

        if (
            typeof role !== 'string' ||
            !validRoles.includes(role as UserRole)
        ) {
            res.status(400).json({ message: 'Invalid user role' });
            return;
        }

        if (id === req.user?.userId && role !== 'ADMIN') {
            res.status(400).json({
                message: 'You cannot remove your own ADMIN role'
            });
            return;
        }

        const user = await User.findByIdAndUpdate(
            id,
            { role },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        res.status(200).json({
            message: 'User role updated successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });
    } catch (error) {
        console.error('Update role error:', error);
        res.status(500).json({
            message: 'Error updating user role'
        });
    }
};

// ACTIVATE / DEACTIVATE user
export const updateUserStatus = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;
        const { isActive } = req.body;

        if (
            typeof id !== 'string' ||
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            res.status(400).json({ message: 'Invalid user ID' });
            return;
        }

        if (typeof isActive !== 'boolean') {
            res.status(400).json({
                message: 'isActive must be true or false'
            });
            return;
        }

        if (id === req.user?.userId && !isActive) {
            res.status(400).json({
                message: 'You cannot deactivate your own account'
            });
            return;
        }

        const user = await User.findByIdAndUpdate(
            id,
            { isActive },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        res.status(200).json({
            message: 'User status updated successfully',
            user
        });
    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({
            message: 'Error updating user status'
        });
    }
};
