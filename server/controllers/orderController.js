import { Op } from 'sequelize';
import {
  CartItem,
  Order,
  OrderItem,
  Product,
  User,
  sequelize,
} from '../models/index.js';

const isValidId = (id) => Number.isInteger(Number(id)) && Number(id) > 0;
const normalizeDeliveryAddress = (address) => {
  if (!address || typeof address !== 'object' || Array.isArray(address)) {
    return null;
  }

  const requiredFields = ['fullName', 'phone', 'addressLine1', 'city', 'postalCode', 'country'];
  const optionalFields = ['addressLine2', 'state'];
  const allFields = [...requiredFields, ...optionalFields];

  if (allFields.some((field) => address[field] !== undefined && typeof address[field] !== 'string')) {
    return null;
  }

  const normalized = Object.fromEntries(
    allFields.map((field) => [field, (address[field] || '').trim()])
  );
  const limits = {
    fullName: 120,
    phone: 30,
    addressLine1: 180,
    addressLine2: 180,
    city: 100,
    state: 100,
    postalCode: 30,
    country: 100,
  };

  if (
    requiredFields.some((field) => !normalized[field]) ||
    allFields.some((field) => normalized[field].length > limits[field])
  ) {
    return null;
  }

  return normalized;
};
const orderIncludes = [{
  model: OrderItem,
  include: [{ model: Product, attributes: ['id', 'name', 'imageUrl'] }],
}];

export const checkout = async (req, res) => {
  const userId = req.user.id;
  if (!isValidId(userId)) {
    return res.status(400).json({ success: false, message: 'Invalid user ID' });
  }

  const deliveryAddress = normalizeDeliveryAddress(req.body?.deliveryAddress);
  const paymentMethod = req.body?.paymentMethod ?? 'mock';
  if (!deliveryAddress) {
    return res.status(400).json({
      success: false,
      message: 'Complete all required delivery address fields',
    });
  }
  if (paymentMethod !== 'mock') {
    return res.status(400).json({
      success: false,
      message: 'Only mock payment is available',
    });
  }

  try {
    const result = await sequelize.transaction(async (transaction) => {
      const user = await User.findByPk(userId, { transaction });
      if (!user) {
        return { status: 404, message: 'User not found' };
      }

      const cartItems = await CartItem.findAll({
        where: { userId },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (cartItems.length === 0) {
        return { status: 400, message: 'Cannot checkout with an empty cart' };
      }

      const productIds = cartItems.map((item) => item.productId);
      const products = await Product.findAll({
        where: { id: { [Op.in]: productIds } },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      const productsById = new Map(products.map((product) => [product.id, product]));

      for (const item of cartItems) {
        const product = productsById.get(item.productId);
        if (!product) {
          return {
            status: 409,
            message: `Product ${item.productId} is no longer available`,
          };
        }
        if (product.stock < item.quantity) {
          return {
            status: 409,
            message: `Insufficient stock for "${product.name}"`,
          };
        }
      }

      const totalCents = cartItems.reduce((sum, item) => {
        const product = productsById.get(item.productId);
        return sum + Math.round(Number(product.price) * 100) * item.quantity;
      }, 0);

      const order = await Order.create({
        userId,
        totalAmount: (totalCents / 100).toFixed(2),
        status: 'confirmed',
        paymentStatus: 'paid',
        deliveryAddress,
        paymentMethod,
      }, { transaction });

      await OrderItem.bulkCreate(
        cartItems.map((item) => {
          const product = productsById.get(item.productId);
          return {
            orderId: order.id,
            productId: product.id,
            quantity: item.quantity,
            price: product.price,
          };
        }),
        { transaction }
      );

      for (const item of cartItems) {
        const product = productsById.get(item.productId);
        await product.update({ stock: product.stock - item.quantity }, { transaction });
      }
      await CartItem.destroy({ where: { userId }, transaction });

      const createdOrder = await Order.findOne({
        where: {
          id: order.id,
          userId: req.user.id,
        },
        include: orderIncludes,
        transaction,
      });
      return { order: createdOrder };
    });

    if (result.message) {
      return res.status(result.status).json({ success: false, message: result.message });
    }

    return res.status(201).json({
      success: true,
      message: 'Checkout completed using mock payment',
      order: result.order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Checkout failed',
      error: error.message,
    });
  }
};

export const getUserOrders = async (req, res) => {
  const userId = req.user.id;
  if (!isValidId(userId)) {
    return res.status(400).json({ success: false, message: 'Invalid user ID' });
  }

  try {
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const orders = await Order.findAll({
      where: { userId },
      include: orderIncludes,
      order: [['createdAt', 'DESC']],
    });
    return res.status(200).json({ success: true, orders });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message,
    });
  }
};

const sendOrderDetails = async (req, res, isConfirmation) => {
  const userId = req.user.id;
  const { id } = req.params;
  if (!isValidId(id) || !isValidId(userId)) {
    return res.status(400).json({ success: false, message: 'Invalid order ID' });
  }

  try {
    const order = await Order.findOne({
      where: { id, userId },
      include: orderIncludes,
    });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    return res.status(200).json({
      success: true,
      ...(isConfirmation ? { confirmation: order } : { order }),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: isConfirmation ? 'Failed to fetch order confirmation' : 'Failed to fetch order details',
      error: error.message,
    });
  }
};

export const getOrderDetails = (req, res) => sendOrderDetails(req, res, false);
export const getOrderConfirmation = (req, res) => sendOrderDetails(req, res, true);
