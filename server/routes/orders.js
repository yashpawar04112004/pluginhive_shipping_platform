const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.get('/', orderController.getAllOrders);
router.get('/:orderId', orderController.getOrderById);
router.post('/', orderController.createOrder);
router.patch('/:orderId/status', orderController.updateOrderStatus);

module.exports = router;
