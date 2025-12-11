import express from 'express';
import { login, selectRole, getProfile } from '../controllers/authController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

// Public routes
router.post('/login', login);
router.post('/select-role', selectRole);

// Protected routes
router.get('/profile', authenticateToken, getProfile);

export default router;
