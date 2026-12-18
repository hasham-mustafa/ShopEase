
import express from 'express';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';

const router = express.Router();

// GET all products
router.get('/', getProducts);

// GET single product
router.get('/:id', getProductById);

// CREATE product
router.post('/', protect, adminOnly, createProduct);

// UPDATE product
router.put('/:id', protect, adminOnly, updateProduct);

// DELETE product
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
