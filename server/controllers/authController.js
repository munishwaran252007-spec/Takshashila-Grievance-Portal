const jwt = require('jsonwebtoken');
const { User } = require('../models/User');

const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured in environment variables.');
  }

  return jwt.sign(
    {
      id: user._id,
      userId: user.userId,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const formatUserPayload = (user) => ({
  id: user._id,
  name: user.name,
  userId: user.userId,
  role: user.role,
  department: user.department,
  createdAt: user.createdAt,
});

// @desc    Authenticate user by User ID and Password
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { userId, password } = req.body;

    if (!userId || !password || typeof userId !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please enter both User ID and Password.',
      });
    }

    const normalizedUserId = userId.trim().toUpperCase();
    const user = await User.findOne({ userId: normalizedUserId }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid User ID or Password.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid User ID or Password.',
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatUserPayload(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get currently logged-in user profile
// @route   GET /api/auth/me
// @access  Private
const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: formatUserPayload(req.user),
  });
};

module.exports = { loginUser, getCurrentUser };
