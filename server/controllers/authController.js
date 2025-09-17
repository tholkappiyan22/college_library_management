const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { generateToken } = require('../middlewares/auth');
const { validationResult } = require('express-validator');

module.exports = {
  /**
   * Register a new user
   */
  register: async (req, res) => {
    try {
      // 1. Validate input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password, name } = req.body;

      // 2. Check if user exists
      const exists = await User.findOne({ where: { email } });
      if (exists) {
        return res.status(409).json({ error: 'Email already in use' });
      }

      // 3. Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // 4. Create user
      const user = await User.create({
        email,
        password: hashedPassword,
        name,
        role: 'user' // Default role
      });

      // 5. Generate token (without sensitive info)
      const token = generateToken({
        id: user.id,
        role: user.role
      });

      // 6. Respond (excluding password hash)
      res.status(201).json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        },
        token
      });
    } catch (error) {
      res.status(500).json({ error: 'Registration failed' });
    }
  },

  /**
   * Login existing user
   */
  login: async (req, res) => {
    try {
      // 1. Validate input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // 2. Find user
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // 3. Verify password
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // 4. Generate token
      const token = generateToken({
        id: user.id,
        role: user.role
      });

      // 5. Set secure HTTP-only cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 3600000 // 1 hour
      });

      // 6. Respond (excluding sensitive data)
      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      });
    } catch (error) {
      res.status(500).json({ error: 'Login failed' });
    }
  },

  /**
   * Logout user
   */
  logout: (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
  },

  /**
   * Get current user profile
   */
  getMe: async (req, res) => {
    try {
      const user = await User.findByPk(req.user.id, {
        attributes: { exclude: ['password'] }
      });
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Cannot fetch user' });
    }
  }
};