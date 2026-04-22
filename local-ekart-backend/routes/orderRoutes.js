const express = require('express');
const { getOrders, createOrder, getOwnerOrders, updateOrderStatus } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getOrders);
router.post('/', protect, createOrder);
router.get('/owner', protect, getOwnerOrders);
router.put('/:id/status', protect, updateOrderStatus);

module.exports = router;
