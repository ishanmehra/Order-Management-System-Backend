const { validationResult } = require('express-validator');
const orderService = require('../services/orderService');

class OrderController {
  async getOrders(req, res) {
    try {
      const orders = await orderService.getOrders(req.user.id, req.user.role);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  async createOrder(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const order = await orderService.createOrder(req.user.id, req.body.items);
      res.status(201).json(order);
    } catch (error) {
      if (error.message === 'Insufficient stock' || error.message === 'Invalid unit conversion') {
        return res.status(400).json({ message: error.message });
      }
      if (error.message === 'Product not found') {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  async updateOrderStatus(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Ensure orderId is converted to a number correctly
      const orderId = Number(req.params.id);
      if (isNaN(orderId) || orderId <= 0) {
        return res.status(400).json({ message: 'Invalid order ID' });
      }
      
      const { status } = req.body;
      
      const order = await orderService.updateOrderStatus(orderId, status, req.user.id);
      res.json(order);
    } catch (error) {
      if (error.message === 'Order not found') {
        return res.status(404).json({ message: error.message });
      }
      if (error.message === 'Order is already in this status') {
        return res.status(400).json({ message: error.message });
      }
      if (error.message === 'Insufficient stock') {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

module.exports = new OrderController();
