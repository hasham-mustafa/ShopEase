
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Order, User } from '../models/index.js';

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    }
  );
};

// REGISTER
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'customer', // Never accept role from public registration
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({
      message: 'Registration failed',
    });
  }
};

export const createAdmin = async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    name.trim().length > 120 ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== 'string' ||
    password.length < 6
  ) {
    return res.status(400).json({
      success: false,
      message: 'Provide a name, valid email, and password with at least 6 characters',
    });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
    }

    const admin = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      role: 'admin',
    });

    return res.status(201).json({
      success: true,
      message: 'Admin account created successfully',
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
    }

    console.error('Create admin error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not create admin account',
    });
  }
};

export const getAdmins = async (req, res) => {
  try {
    const admins = await User.findAll({
      where: { role: 'admin' },
      attributes: ['id', 'name', 'email', 'createdAt'],
      order: [['name', 'ASC']],
    });

    return res.status(200).json({ success: true, admins });
  } catch (error) {
    console.error('Get admins error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not load admin accounts',
    });
  }
};

export const deleteAdmin = async (req, res) => {
  const adminId = Number(req.params.id);
  if (!Number.isSafeInteger(adminId) || adminId < 1) {
    return res.status(400).json({
      success: false,
      message: 'Valid admin ID is required',
    });
  }

  if (Number(req.user.id) === adminId) {
    return res.status(400).json({
      success: false,
      message: 'You cannot delete your own admin account',
    });
  }

  try {
    const admin = await User.findOne({
      where: { id: adminId, role: 'admin' },
    });
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin account not found',
      });
    }

    const orderCount = await Order.count({ where: { userId: adminId } });
    if (orderCount > 0) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete this admin because their account has order history',
      });
    }

    await admin.destroy();
    return res.status(200).json({
      success: true,
      message: 'Admin account deleted successfully',
    });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete this admin because their account has related records',
      });
    }

    console.error('Delete admin error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not delete admin account',
    });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    const user = await User.findOne({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      message: 'Login failed',
    });
  }
};

// GET LOGGED-IN USER
export const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({
      message: 'Could not fetch profile',
    });
  }
};
