
import { Op } from 'sequelize';
import { Product, Category } from '../models/index.js';

const isValidId = (id) => Number.isInteger(Number(id)) && Number(id) > 0;

// GET all products with search, filter, sorting and pagination
export const getProducts = async (req, res) => {
  try {
    const {
      search = req.query.name ?? '',
      categoryId,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'DESC',
    } = req.query;

    if (typeof search !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Search term must be a string',
      });
    }

    if (categoryId !== undefined && !isValidId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID',
      });
    }

    const allowedSortFields = [
      'name',
      'price',
      'createdAt',
      'stock',
    ];

    const safeSortBy = allowedSortFields.includes(sortBy)
      ? sortBy
      : 'createdAt';

    const safeOrder = typeof order === 'string' && order.toUpperCase() === 'ASC'
      ? 'ASC'
      : 'DESC';

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const offset = (currentPage - 1) * pageSize;

    const where = {};

    if (search.trim()) {
      where.name = {
        [Op.iLike]: `%${search.trim()}%`,
      };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [
        {
          model: Category,
          attributes: ['id', 'name'],
        },
      ],
      limit: pageSize,
      offset,
      order: [[safeSortBy, safeOrder]],
    });

    res.status(200).json({
      success: true,
      totalProducts: count,
      currentPage,
      totalPages: Math.ceil(count / pageSize),
      products: rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message,
    });
  }
};

// GET single product
export const getProductById = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid product ID',
    });
  }

  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        {
          model: Category,
          attributes: ['id', 'name'],
        },
      ],
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message,
    });
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      stock,
      imageUrl,
      categoryId,
    } = req.body;

    // Validate required fields
    if (typeof name !== 'string' || !name.trim() || price === undefined || !isValidId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: 'A valid name, price and categoryId are required',
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a valid non-negative number',
      });
    }

    if (
      stock !== undefined &&
      (!Number.isInteger(Number(stock)) || Number(stock) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Stock must be a non-negative whole number',
      });
    }

    // Check whether category exists
    const category = await Category.findByPk(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    // Create product
    const product = await Product.create({
      name: name.trim(),
      description,
      price,
      stock: stock ?? 0,
      imageUrl,
      categoryId,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message,
    });
  }
};


// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const {
      name,
      description,
      price,
      stock,
      imageUrl,
      categoryId,
    } = req.body;

    if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Product name cannot be empty',
      });
    }

    if (
      price !== undefined &&
      (!Number.isFinite(Number(price)) || Number(price) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a valid non-negative number',
      });
    }

    if (
      stock !== undefined &&
      (!Number.isInteger(Number(stock)) || Number(stock) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Stock must be a non-negative whole number',
      });
    }

    if (categoryId !== undefined) {
      if (!isValidId(categoryId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid category ID',
        });
      }

      const category = await Category.findByPk(categoryId);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }
    }

    // Update only the fields provided
    await product.update({
      ...(name !== undefined && { name: name.trim() }),
      ...(description !== undefined && { description }),
      ...(price !== undefined && { price }),
      ...(stock !== undefined && { stock }),
      ...(imageUrl !== undefined && { imageUrl }),
      ...(categoryId !== undefined && { categoryId }),
    });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message,
    });
  }
};


// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    await product.destroy();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
      error: error.message,
    });
  }
};
