
import express from 'express';
import { authenticateUser } from '../middleware/auth.middleware.js';


import { registerUser,loginUser } from '../controllers/auth.controller.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/profile', authenticateUser, (req, res) => {
    res.status(200).json({
        message: 'Authentication successful',
        user: req.user
    });
});

export default router;
