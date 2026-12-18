import { Category, Product } from '../models/index.js';

const isValidId = (id) => Number.isInteger(Number(id)) && Number(id) > 0;

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      order: [['name', 'ASC']],
    });

    return res.status(200).json({ success: true, categories });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message,
    });
  }
};

export const getCategoryById = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid category ID' });
  }

  try {
    const category = await Category.findByPk(req.params.id, {
      include: [{ model: Product }],
    });

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    return res.status(200).json({ success: true, category });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch category',
      error: error.message,
    });
  }
};

export const createCategory = async (req, res) => {
  const { name, description } = req.body;

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ success: false, message: 'A category name is required' });
  }

  try {
    const category = await Category.create({
      name: name.trim(),
      description,
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category,
    });
  } catch (error) {
    const isDuplicate = error.name === 'SequelizeUniqueConstraintError';
    return res.status(isDuplicate ? 409 : 500).json({
      success: false,
      message: isDuplicate ? 'A category with this name already exists' : 'Failed to create category',
      error: error.message,
    });
  }
};

export const updateCategory = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid category ID' });
  }

  const { name, description } = req.body;
  if (name === undefined && description === undefined) {
    return res.status(400).json({
      success: false,
      message: 'At least one of name or description must be provided',
    });
  }
  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    return res.status(400).json({ success: false, message: 'Category name cannot be empty' });
  }

  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await category.update({
      ...(name !== undefined && { name: name.trim() }),
      ...(description !== undefined && { description }),
    });

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      category,
    });
  } catch (error) {
    const isDuplicate = error.name === 'SequelizeUniqueConstraintError';
    return res.status(isDuplicate ? 409 : 500).json({
      success: false,
      message: isDuplicate ? 'A category with this name already exists' : 'Failed to update category',
      error: error.message,
    });
  }
};

export const deleteCategory = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid category ID' });
  }

  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const productCount = await Product.count({ where: { categoryId: category.id } });
    if (productCount > 0) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete a category that still contains products',
      });
    }

    await category.destroy();
    return res.status(200).json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to delete category',
      error: error.message,
    });
  }
};
