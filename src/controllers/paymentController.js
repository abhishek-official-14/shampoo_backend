// src/controllers/paymentController.js
const razorpay = require('../config/razorpay');
const Order = require('../models/Order');
const crypto = require('crypto');
const AppError = require('../utils/appError');

exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    
    const order = await Order.findById(orderId);
    
    if (!order) {
      return next(new AppError('Order not found', 404));
    }
    
    // Check if user owns the order
    if (order.user.toString() !== req.user.id) {
      return next(new AppError('You are not authorized to pay for this order', 403));
    }
    
    // Check if already paid
    if (order.isPaid) {
      return next(new AppError('Order is already paid', 400));
    }
    
    const options = {
      amount: Math.round(order.totalPrice * 100), // Convert to paise
      currency: 'INR',
      receipt: `receipt_${order.orderId}`,
      notes: {
        orderId: order._id.toString(),
        userId: req.user.id
      }
    };
    
    const razorpayOrder = await razorpay.orders.create(options);
    
    // Update order with razorpay order ID
    order.razorpayOrderId = razorpayOrder.id;
    await order.save();
    
    res.status(200).json({
      status: 'success',
      data: {
        order: razorpayOrder,
        key: process.env.RAZORPAY_KEY_ID
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');
    
    if (expectedSignature !== razorpay_signature) {
      return next(new AppError('Payment verification failed', 400));
    }
    
    // Find and update order
    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    
    if (!order) {
      return next(new AppError('Order not found', 404));
    }
    
    order.paymentStatus = 'paid';
    order.isPaid = true;
    order.paidAt = Date.now();
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    
    await order.save();
    
    res.status(200).json({
      status: 'success',
      message: 'Payment verified successfully',
      data: {
        order
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getPaymentStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    
    const order = await Order.findById(orderId);
    
    if (!order) {
      return next(new AppError('Order not found', 404));
    }
    
    res.status(200).json({
      status: 'success',
      data: {
        paymentStatus: order.paymentStatus,
        isPaid: order.isPaid
      }
    });
  } catch (error) {
    next(error);
  }
};