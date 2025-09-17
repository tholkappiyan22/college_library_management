const { body } = require('express-validator');

module.exports = {
  registerValidator: [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
    body('name').notEmpty().trim()
  ],
  loginValidator: [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ]
};