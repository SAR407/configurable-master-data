
import express from 'express';

import {
    getAllUsers,
    getUserById,
    updateUserRole,
    updateUserStatus
} from '../controllers/user.controller.js';

import { authenticateUser } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/role.middleware.js';

const router = express.Router();

// All user-management APIs require authentication
router.use(authenticateUser);

// Only ADMIN can manage users
router.use(authorizeRoles('ADMIN'));

// Get all users
router.get('/', getAllUsers);

// Get one user
router.get('/:id', getUserById);

// Change user role
router.put('/:id/role', updateUserRole);

// Activate or deactivate user
router.patch('/:id/status', updateUserStatus);

export default router;
