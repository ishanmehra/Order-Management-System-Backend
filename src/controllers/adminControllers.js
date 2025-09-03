const orderService = require('../services/orderService');

class AdminController {
  async getAnalytics(req, res) {
    try {
      const analytics = await orderService.getAnalytics();
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

module.exports = new AdminController();
