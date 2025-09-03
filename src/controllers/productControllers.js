const { validationResult } = require('express-validator');
const productService = require('../services/productService');

class ProductController {
  async getAllProducts(req, res) {
    try {
      const filters = {};
      // Add supplier filter if provided
      if (req.query.supplierId) {
        filters.supplierId = parseInt(req.query.supplierId);
      }

      const products = await productService.getAllProducts(filters);
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  async createProduct(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const product = await productService.createProduct(req.user.id, req.body);
      res.status(201).json(product);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  async updateProduct(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const productId = parseInt(req.params.id);
      const product = await productService.updateProduct(productId, req.user.id, req.body);
      res.json(product);
    } catch (error) {
      if (error.message === 'Product not found or unauthorized') {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  async updateStock(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const productId = parseInt(req.params.id);
      const { stockQuantity } = req.body;
      const product = await productService.updateStockQuantity(productId, req.user.id, stockQuantity);
      res.json(product);
    } catch (error) {
      if (error.message === 'Product not found or unauthorized') {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

module.exports = new ProductController();
