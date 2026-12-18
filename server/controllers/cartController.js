import { Category, CartItem, Product, User, sequelize } from '../models/index.js';

const isValidId = (id) => Number.isInteger(Number(id)) && Number(id) > 0;
const isValidQuantity = (quantity) => Number.isInteger(Number(quantity)) && Number(quantity) > 0;

export const getCart = async (req, res) => {
  const userId = req.user.id;
  if (!isValidId(userId)) {
    return res.status(400).json({ success: false, message: 'Invalid user ID' });
  }

  try {
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const items = await CartItem.findAll({
      where: { userId },
      include: [{
        model: Product,
        include: [{ model: Category, attributes: ['id', 'name'] }],
      }],
      order: [['createdAt', 'ASC']],
    });

    return res.status(200).json({ success: true, items });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch cart',
      error: error.message,
    });
  }
};

export const addToCart = async (req, res) => {
  const userId = req.user.id;
  const { productId, quantity = 1 } = req.body;
  if (!isValidId(userId) || !isValidId(productId)) {
    return res.status(400).json({ success: false, message: 'Valid productId is required' });
  }
  if (!isValidQuantity(quantity)) {
    return res.status(400).json({ success: false, message: 'Quantity must be a positive whole number' });
  }

  try {
    const result = await sequelize.transaction(async (transaction) => {
      const user = await User.findByPk(userId, { transaction });
      if (!user) {
        return { status: 404, message: 'User not found' };
      }

      const product = await Product.findByPk(productId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!product) {
        return { status: 404, message: 'Product not found' };
      }
      if (product.stock < Number(quantity)) {
        return { status: 409, message: 'Requested quantity exceeds available stock' };
      }

      const item = await CartItem.findOne({
        where: { userId, productId },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      const updatedQuantity = (item ? item.quantity : 0) + Number(quantity);
      if (updatedQuantity > product.stock) {
        return { status: 409, message: 'Requested quantity exceeds available stock' };
      }

      if (item) {
        await item.update({ quantity: updatedQuantity }, { transaction });
        return { status: 200, item };
      }

      const newItem = await CartItem.create(
        { userId, productId, quantity: Number(quantity) },
        { transaction }
      );
      return { status: 201, item: newItem };
    });

    if (result.message) {
      return res.status(result.status).json({ success: false, message: result.message });
    }
    return res.status(result.status).json({
      success: true,
      message: 'Cart updated successfully',
      item: result.item,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to add product to cart',
      error: error.message,
    });
  }
};

export const updateCartItem = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { quantity } = req.body;
  if (!isValidId(id) || !isValidId(userId)) {
    return res.status(400).json({ success: false, message: 'Valid cart item ID is required' });
  }
  if (!isValidQuantity(quantity)) {
    return res.status(400).json({ success: false, message: 'Quantity must be a positive whole number' });
  }

  try {
    const result = await sequelize.transaction(async (transaction) => {
      const cartItem = await CartItem.findOne({
        where: {
          id: req.params.id,
          userId: req.user.id,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!cartItem) {
        return { status: 404, message: 'Cart item not found' };
      }

      const product = await Product.findByPk(cartItem.productId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!product) {
        return { status: 404, message: 'Product not found' };
      }
      if (Number(quantity) > product.stock) {
        return { status: 409, message: 'Requested quantity exceeds available stock' };
      }

      await cartItem.update({ quantity: Number(quantity) }, { transaction });
      return { item: cartItem };
    });

    if (result.message) {
      return res.status(result.status).json({ success: false, message: result.message });
    }
    return res.status(200).json({
      success: true,
      message: 'Cart quantity updated successfully',
      item: result.item,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update cart item',
      error: error.message,
    });
  }
};

export const removeCartItem = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  if (!isValidId(id) || !isValidId(userId)) {
    return res.status(400).json({ success: false, message: 'Valid cart item ID is required' });
  }

  try {
    const cartItem = await CartItem.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
    });
    if (!cartItem) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }

    await cartItem.destroy();
    return res.status(200).json({ success: true, message: 'Cart item removed successfully' });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to remove cart item',
      error: error.message,
    });
  }
};

export const clearCart = async (req, res) => {
  const userId = req.user.id;
  if (!isValidId(userId)) {
    return res.status(400).json({ success: false, message: 'Invalid user ID' });
  }

  try {
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await CartItem.destroy({ where: { userId } });
    return res.status(200).json({ success: true, message: 'Cart cleared successfully' });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to clear cart',
      error: error.message,
    });
  }
};
