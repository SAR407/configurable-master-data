
import express from 'express';

import {
    createCollection,
    getCollections,
    getCollectionById,
    updateCollection,
    updateCollectionAccess,
    deleteCollection,
    createRecord,
    getRecords,
    getRecordById,
    updateRecord,
    deleteRecord
} from '../controllers/masterData.controller.js';

import {
    authorizeCollectionAccess
} from '../middleware/collectionAccess.middleware.js';

import {
    authenticateUser
} from '../middleware/auth.middleware.js';

import {
    authorizeRoles
} from '../middleware/role.middleware.js';

const router = express.Router();

router.use(authenticateUser);

// View collections
router.get('/', getCollections);

router.get(
    '/:id',
    authorizeCollectionAccess,
    getCollectionById
);

// Create collection
router.post(
    '/',
    authorizeRoles('ADMIN', 'PROJECT_MANAGER'),
    createCollection
);

// Update collection structure
router.put(
    '/:id',
    authorizeRoles('ADMIN', 'PROJECT_MANAGER'),
    updateCollection
);

// Assign collection access
router.patch(
    '/:id/access',
    authorizeRoles('ADMIN', 'PROJECT_MANAGER'),
    updateCollectionAccess
);

// Delete collection
router.delete(
    '/:id',
    authorizeRoles('ADMIN', 'PROJECT_MANAGER'),
    deleteCollection
);

// Create record
router.post(
    '/:id/records',
    authorizeCollectionAccess,
    createRecord
);

// Get all records
router.get(
    '/:id/records',
    authorizeCollectionAccess,
    getRecords
);

// Get one record
router.get(
    '/:id/records/:recordId',
    authorizeCollectionAccess,
    getRecordById
);

// Update record
router.put(
    '/:id/records/:recordId',
    authorizeCollectionAccess,
    updateRecord
);

// Delete record
router.delete(
    '/:id/records/:recordId',
    authorizeCollectionAccess,
    deleteRecord
);

export default router;
