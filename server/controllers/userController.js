const { User, USER_ROLES } = require('../models/User');

// @desc    Get all users (for Dean / Admin oversight)
// @route   GET /api/users
// @access  Private (Dean / Admin only)
const getAllUsers = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.role && USER_ROLES.includes(req.query.role)) {
      filter.role = req.query.role;
    }

    const users = await User.find(filter).sort({ role: 1, createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: users.length,
      users: users.map((u) => ({
        id: u._id,
        name: u.name,
        userId: u.userId,
        role: u.role,
        department: u.department,
        createdAt: u.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new university user account
// @route   POST /api/users
// @access  Private (Dean / Admin only)
const createUser = async (req, res, next) => {
  try {
    const { name, userId, password, role, department } = req.body;

    if (!name || !userId || !password || !role || !department) {
      return res.status(400).json({
        success: false,
        message: 'Name, User ID, Password, Role, and Department are all required.',
      });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    if (!USER_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be Student, HOD, or Dean / Admin.',
      });
    }

    const normalizedUserId = userId.trim().toUpperCase();
    const existing = await User.findOne({ userId: normalizedUserId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `User ID ${normalizedUserId} is already registered.`,
      });
    }

    const passwordHash = await User.hashPassword(password);
    const created = await User.create({
      name: name.trim(),
      userId: normalizedUserId,
      passwordHash,
      role,
      department: department.trim(),
    });

    return res.status(201).json({
      success: true,
      message: `${role} account (${created.userId}) created successfully.`,
      user: {
        id: created._id,
        name: created.name,
        userId: created.userId,
        role: created.role,
        department: created.department,
        createdAt: created.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, createUser };
