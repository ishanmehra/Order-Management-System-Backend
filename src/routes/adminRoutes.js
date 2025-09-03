const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const adminController = require('../controllers/adminControllers');

// Get order analytics (Admin only)
router.get('/analytics', [
  authenticate,
  authorize('ADMIN')
], adminController.getAnalytics);

module.exports = router;
