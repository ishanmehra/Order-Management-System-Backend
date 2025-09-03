const router = require('express').Router();
const { body } = require('express-validator');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const orderController = require('../controllers/orderControllers');

// Get orders (filtered by role)
router.get('/', authenticate, orderController.getOrders);

// Place new order (Buyer only)
router.post('/', [
  authenticate,
  authorize('BUYER'),
  body('items').isArray(),
  body('items.*.productId').isInt({ min: 1 }),
  body('items.*.quantity').isFloat({ min: 0.1 }),
  body('items.*.unitOfMeasure').isIn(['KG', 'GM', 'LT', 'ML'])
], orderController.createOrder);

// Update order status (Admin only)
router.patch('/:id/status', [
  authenticate,
  authorize('ADMIN'),
  body('status').isIn(['PENDING', 'APPROVED', 'FULFILLED', 'CANCELLED'])
], orderController.updateOrderStatus);

module.exports = router;
