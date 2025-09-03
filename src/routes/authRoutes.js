const router = require('express').Router();
const { body } = require('express-validator');
const { authenticate } = require('../middleware/authMiddleware');
const authController = require('../controllers/authControllers');

// Login route
router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty()
], authController.login);

// Register route
router.post('/register', [
  body('name').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['BUYER', 'SUPPLIER', 'ADMIN'])
], authController.register);

module.exports = router;
