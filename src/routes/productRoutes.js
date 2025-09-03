const router = require('express').Router();
const { body } = require('express-validator');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const productController = require('../controllers/productControllers');

// Get all products
router.get('/', productController.getAllProducts);

// Add new product (Supplier only)
router.post('/', [
  authenticate,
  authorize('SUPPLIER'),
  body('name').notEmpty(),
  body('pricePerUnit').isFloat({ min: 0 }),
  body('unitOfMeasure').isIn(['KG', 'GM', 'LT', 'ML']),
  body('conversionFactor').isFloat({ min: 0 }),
  body('stockQuantity').isFloat({ min: 0 })
], productController.createProduct);

// Update product (Supplier only)
router.patch('/:id', [
  authenticate,
  authorize('SUPPLIER'),
  body('pricePerUnit').optional().isFloat({ min: 0 }),
  body('stockQuantity').optional().isFloat({ min: 0 })
], productController.updateProduct);

// Update stock quantity (Supplier only)
router.patch('/:id/stock', [
  authenticate,
  authorize('SUPPLIER'),
  body('stockQuantity').isFloat({ min: 0 })
], productController.updateStock);

module.exports = router;
