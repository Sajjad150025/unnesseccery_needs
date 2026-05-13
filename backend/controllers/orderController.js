const Order = require('../models/Order');

// @desc    Create a new order
// @route   POST /api/orders
// @access  Public
exports.createOrder = async (req, res) => {
    try {
        const { items, totalAmount, paymentMethod, customerInfo } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ success: false, error: 'No items in order' });
        }

        // Mock payment processing or COD
        const transactionId = paymentMethod === 'COD' 
            ? 'cod_' + Math.random().toString(36).substr(2, 9)
            : 'txn_' + Math.random().toString(36).substr(2, 9);

        const order = await Order.create({
            items,
            totalAmount,
            paymentInfo: {
                method: paymentMethod,
                transactionId
            },
            customerInfo,
            status: paymentMethod === 'COD' ? 'pending' : 'paid'
        });

        res.status(201).json({ success: true, data: order });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Admin
exports.getOrders = async (req, res) => {
    try {
        const orders = await Order.find().populate('items.product').sort('-createdAt');
        res.status(200).json({ success: true, count: orders.length, data: orders });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
