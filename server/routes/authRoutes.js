import express from 'express';
import {
  register,
  login,
  createAdmin,
  getAdmins,
  deleteAdmin,
  getMe,
} from '../controllers/authController.js';

import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/admins', protect, adminOnly, createAdmin);
router.get('/admins', protect, adminOnly, getAdmins);
router.delete('/admins/:id', protect, adminOnly, deleteAdmin);
router.get('/me', protect, getMe);

export default router;