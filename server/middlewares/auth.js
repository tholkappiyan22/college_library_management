const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { JWT_SECRET } = process.env;
const createError = require('http-errors');

class AuthMiddleware {
  static verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET, {
        algorithms: ['HS256'],
        maxAge: '1h'
      });
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw createError(401, 'Token expired');
      }
      throw createError(401, 'Invalid token');
    }
  }

  static async authenticate(req, res, next) {
    try {
      // 1. Extract token
      const token = this.extractToken(req);
      
      // 2. Verify token
      const decoded = this.verifyToken(token);

      // 3. Fetch user
      const user = await this.validateUser(decoded);

      // 4. Attach user to request
      this.attachUser(req, res, user);

      return next();
    } catch (error) {
      this.handleAuthError(res, error);
      return next(error);
    }
  }

  static extractToken(req) {
    const token = req.header('Authorization')?.replace(/^Bearer\s+/i, '') || 
                 req.cookies?.accessToken ||
                 req.query?.token;

    if (!token) {
      throw createError(401, 'Authentication token required');
    }
    return token;
  }

  static async validateUser(decoded) {
    const user = await User.findByPk(decoded.userId, {
      attributes: ['id', 'role', 'email', 'passwordChangedAt']
    });

    if (!user) {
      throw createError(401, 'User not found');
    }

    if (user.passwordChangedAt && 
        new Date(user.passwordChangedAt) > new Date(decoded.iat * 1000)) {
      throw createError(401, 'Token invalid - password changed');
    }

    return user;
  }

  static attachUser(req, res, user) {
    req.user = {
      id: user.id,
      role: user.role,
      email: user.email
    };
    res.set('X-Authenticated-User', user.id);
  }

  static handleAuthError(res, error) {
    res.clearCookie('accessToken');
  }

  static authorize(roles = []) {
    if (typeof roles === 'string') {
      roles = [roles];
    }

    return (req, res, next) => {
      try {
        if (!req.user) {
          throw createError(401, 'Not authenticated');
        }

        if (roles.length && !roles.includes(req.user.role)) {
          throw createError(403, `Requires roles: ${roles.join(', ')}`);
        }

        return next();
      } catch (error) {
        return next(error);
      }
    };
  }

  static generateToken(user) {
    return jwt.sign(
      {
        userId: user.id,
        role: user.role,
        iat: Math.floor(Date.now() / 1000)
      },
      JWT_SECRET,
      {
        expiresIn: '1h',
        algorithm: 'HS256'
      }
    );
  }
}

// Export as a single middleware object
module.exports = {
  authenticate: AuthMiddleware.authenticate.bind(AuthMiddleware),
  authorize: AuthMiddleware.authorize.bind(AuthMiddleware),
  generateToken: AuthMiddleware.generateToken.bind(AuthMiddleware)
};