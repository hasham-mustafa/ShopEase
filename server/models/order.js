
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Order = sequelize.define(
  'Order',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },

    status: {
      type: DataTypes.ENUM(
        'pending',
        'confirmed',
        'shipped',
        'delivered',
        'cancelled'
      ),
      defaultValue: 'pending',
    },

    paymentStatus: {
      type: DataTypes.ENUM(
        'pending',
        'paid',
        'failed'
      ),
      defaultValue: 'pending',
    },

    deliveryAddress: {
      type: DataTypes.JSONB,
      allowNull: false,
      field: 'delivery_address',
    },

    paymentMethod: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'mock',
      field: 'payment_method',
    },

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'orders',
    timestamps: true,
  }
);

export default Order;
