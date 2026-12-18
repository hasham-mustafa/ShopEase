import express from 'express';
import { protect } from '../middleware/authMiddleware.js';

import {
  checkout,
  getUserOrders,
  getOrderDetails,
  getOrderConfirmation,
} from '../controllers/orderController.js';

const router = express.Router();

router.use(protect);

router.post('/checkout', checkout);
router.get('/', getUserOrders);
router.get('/:id/confirmation', getOrderConfirmation);
router.get('/:id', getOrderDetails);

export default router;
