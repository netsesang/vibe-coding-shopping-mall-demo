const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const axios = require('axios');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
    const {
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        isPaid,
        paidAt,
        paymentResult
    } = req.body;

    if (orderItems && orderItems.length === 0) {
        res.status(400);
        throw new Error('No order items');
        return;
    } else {
        // 1. Duplicate Order Check
        if (paymentResult && paymentResult.id) {
            const existingOrder = await Order.findOne({ 'paymentResult.id': paymentResult.id });
            if (existingOrder) {
                res.status(400);
                throw new Error('이미 처리된 주문입니다.'); // Duplicate order
                return;
            }
        }

        // 2. PortOne Payment Verification (Strict)
        try {
            const { IAMPORT_API_KEY, IAMPORT_API_SECRET } = process.env;

            // Get Access Token
            const getTokenResponse = await axios.post('https://api.iamport.kr/users/getToken', {
                imp_key: IAMPORT_API_KEY,
                imp_secret: IAMPORT_API_SECRET
            });
            const { access_token } = getTokenResponse.data.response;

            // Get Payment Data
            const paymentResponse = await axios.get(`https://api.iamport.kr/payments/${paymentResult.id}`, {
                headers: { Authorization: access_token }
            });
            const paymentData = paymentResponse.data.response;

            // Verify Amount and Status
            // Use integer for comparison to avoid small float discrepancies, or trusted range
            // PortOne returns amount as number
            if (paymentData.amount !== totalPrice) {
                res.status(400);
                throw new Error('결제 금액 위변조가 감지되었습니다.');
            }
            if (paymentData.status !== 'paid') {
                res.status(400);
                throw new Error('결제가 정상적으로 완료되지 않았습니다.');
            }

        } catch (error) {
            console.error('Payment verification failed:', error);
            // Verify failure should block order creation
            res.status(400);
            throw new Error('결제 검증에 실패했습니다. (API Error)');
            return;
        }

        // 3. Server-side Price Verification (Double Check against DB)
        // Fetch products to check real prices
        const productIds = orderItems.map(item => item.product);
        const dbProducts = await Product.find({ _id: { $in: productIds } });

        let calculatedItemsPrice = 0;
        orderItems.forEach(item => {
            const dbProduct = dbProducts.find(p => p._id.toString() === item.product.toString());
            if (dbProduct) {
                calculatedItemsPrice += dbProduct.price * item.qty;
            }
        });

        // Basic check: Allow small floating point difference or exact match
        // Note: taxPrice and shippingPrice are currently trusted from client or logic needs to be duplicated here.
        // For strict verification, you should also recalculate tax and shipping on server.
        const expectedTotalPrice = calculatedItemsPrice + (shippingPrice || 0) + (taxPrice || 0);

        // Allow 1% margin of error for floating point issues or just check equality
        if (Math.abs(totalPrice - expectedTotalPrice) > 100) {
            res.status(400);
            throw new Error('결제 금액 검증 실패: 금액이 일치하지 않습니다.');
            return;
        }

        const order = new Order({
            user: req.user._id,
            orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
            isPaid,
            paidAt,
            paymentResult
        });

        const createdOrder = await order.save(); // Save only if verification passed

        // Optional: Clear user cart after order creation
        // await Cart.findOneAndDelete({ user: req.user._id });

        res.status(201).json(createdOrder);
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (order) {
        res.json(order);
    } else {
        res.status(404).json({ message: 'Order not found' });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).populate('user', 'name email');
    res.json(orders);
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
    const orders = await Order.find({}).populate('user', 'name email');
    res.json(orders);
};

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
const updateOrderToPaid = async (req, res) => {
    const order = await Order.findById(req.params.id);

    if (order) {
        order.isPaid = true;
        order.paidAt = Date.now();
        // Payment result from gateway (future implementation)
        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } else {
        res.status(404).json({ message: 'Order not found' });
    }
};

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
const updateOrderToDelivered = async (req, res) => {
    const order = await Order.findById(req.params.id);

    if (order) {
        order.isDelivered = true;
        order.deliveredAt = Date.now();
        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } else {
        res.status(404).json({ message: 'Order not found' });
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
const updateOrderStatus = async (req, res) => {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (order) {
        order.status = status;

        // Auto-update isDelivered if status implies completion
        if (status === '배송완료' || status === '완료') {
            order.isDelivered = true;
            order.deliveredAt = Date.now();
        }

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } else {
        res.status(404).json({ message: 'Order not found' });
    }
};

module.exports = {
    addOrderItems,
    getOrderById,
    getMyOrders,
    getOrders,
    updateOrderToPaid,
    updateOrderToDelivered,
    updateOrderStatus
};
