
import sequelize from '../config/database.js';

import User from './user.js';
import Category from './category.js';
import Product from './product.js';
import CartItem from './cartItem.js';
import Order from './order.js';
import OrderItem from './orderItem.js';

// Category and Product
Category.hasMany(Product, {
  foreignKey: 'categoryId',
  onDelete: 'RESTRICT',
});

Product.belongsTo(Category, {
  foreignKey: 'categoryId',
});

// User and CartItem
User.hasMany(CartItem, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

CartItem.belongsTo(User, {
  foreignKey: 'userId',
});

Product.hasMany(CartItem, {
  foreignKey: 'productId',
  onDelete: 'CASCADE',
});

CartItem.belongsTo(Product, {
  foreignKey: 'productId',
});

// User and Order
User.hasMany(Order, {
  foreignKey: 'userId',
  onDelete: 'RESTRICT',
});

Order.belongsTo(User, {
  foreignKey: 'userId',
});

// Order and OrderItem
Order.hasMany(OrderItem, {
  foreignKey: 'orderId',
  onDelete: 'CASCADE',
});

OrderItem.belongsTo(Order, {
  foreignKey: 'orderId',
});

// Product and OrderItem
Product.hasMany(OrderItem, {
  foreignKey: 'productId',
  onDelete: 'RESTRICT',
});

OrderItem.belongsTo(Product, {
  foreignKey: 'productId',
});

export {
  sequelize,
  User,
  Category,
  Product,
  CartItem,
  Order,
  OrderItem,
};
