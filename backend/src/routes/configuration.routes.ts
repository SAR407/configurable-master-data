

import express from 'express';

import {
    createConfiguration,
    getConfigurations,
    getConfigurationById,
    updateConfiguration,
    toggleConfigurationStatus
} from '../controllers/configuration.controller.js';

import { authenticateUser } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/role.middleware.js';

const router = express.Router();

// All configuration APIs require JWT authentication and ADMIN or PROJECT_MANAGER role
router.use(authenticateUser);
router.use(authorizeRoles('ADMIN', 'PROJECT_MANAGER'));

router.get('/', getConfigurations);
router.get('/:id', getConfigurationById);
router.post('/', createConfiguration);
router.put('/:id', updateConfiguration);
router.patch('/:id/active', toggleConfigurationStatus);

// No DELETE route: built-in Status/Priority configurations cannot be deleted.

export default router;