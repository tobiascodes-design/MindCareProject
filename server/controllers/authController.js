const User = require('../models/User');
const { generateToken } = require('../middleware/verifyToken');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, email, password, role, anonymousName } = req.body;

    // ✅ Step 1: Basic validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, and role are required'
      });
    }

    // ✅ Step 2: Validate role
    if (!['student', 'counselor'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either "student" or "counselor"'
      });
    }

    // ✅ Step 3: Prepare query for duplicates
    const query = [{ email: email.toLowerCase() }];
    if (anonymousName?.trim()) {
      query.push({ anonymousName: anonymousName.trim() });
    }

    const existingUser = await User.findOne({ $or: query });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message:
          existingUser.email === email.toLowerCase()
            ? 'User with this email already exists'
            : 'Anonymous name is already taken'
      });
    }

    // ✅ Step 4: Create new user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role,
      anonymousName: anonymousName?.trim() || `user_${Date.now()}`
    });

    // ✅ Step 5: Generate token
    const token = generateToken(user._id);

    // ✅ Step 6: Send response
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          anonymousName: user.anonymousName
        },
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ✅ Step 1: Basic validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // ✅ Step 2: Find user by email
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // ✅ Step 3: Compare passwords
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // ✅ Step 4: Generate token
    const token = generateToken(user._id);

    // ✅ Step 5: Return user data (without password)
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          anonymousName: user.anonymousName
        },
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          anonymousName: user.anonymousName
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  getMe
};
