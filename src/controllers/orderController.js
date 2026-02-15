// src/controllers/orderController.js
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const AppError = require('../utils/appError');
const APIFeatures = require('../utils/apiFeatures');

exports.createOrder = async (req, res, next) => {
  const session = await Order.startSession();
  session.startTransaction();
  
  try {
    const { shippingAddress, paymentMethod, notes } = req.body;
    
    // Get user's cart
    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
    
    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();
      return next(new AppError('Your cart is empty', 400));
    }
    
    // Check stock and prepare order items
    const orderItems = [];
    const productUpdates = [];
    
    for (const item of cart.items) {
      const product = item.product;
      
      if (product.stock < item.quantity) {
        await session.abortTransaction();
        return next(new AppError(`Insufficient stock for ${product.name}`, 400));
      }
      
      orderItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price: product.price,
        image: product.images[0]?.url || ''
      });
      
      // Update product stock
      productUpdates.push({
        updateOne: {
          filter: { _id: product._id },
          update: { $inc: { stock: -item.quantity } }
        }
      });
    }
    
    // Calculate prices
    const itemsPrice = cart.totalPrice;
    const shippingPrice = itemsPrice > 1000 ? 0 : 50; // Free shipping above ₹1000
    const taxPrice = itemsPrice * 0.18; // 18% GST
    const totalPrice = itemsPrice + shippingPrice + taxPrice;
    
    // Create order
    const order = await Order.create([{
      user: req.user.id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      notes,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending'
    }], { session });
    
    // Update product stocks
    await Product.bulkWrite(productUpdates, { session });
    
    // Clear cart
    await Cart.findOneAndUpdate(
      { user: req.user.id },
      { items: [], totalPrice: 0, totalItems: 0 },
      { session }
    );
    
    await session.commitTransaction();
    session.endSession();
    
    res.status(201).json({
      status: 'success',
      data: {
        order: order[0]
      }
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const features = new APIFeatures(
      Order.find({ user: req.user.id }),
      req.query
    )
      .sort()
      .paginate();
    
    const orders = await features.query;
    const total = await Order.countDocuments({ user: req.user.id });
    
    res.status(200).json({
      status: 'success',
      results: orders.length,
      total,
      data: {
        orders
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return next(new AppError('Order not found', 404));
    }
    
    // Check if user owns the order or is admin
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('You are not authorized to view this order', 403));
    }
    
    res.status(200).json({
      status: 'success',
      data: {
        order
      }
    });
  } catch (error) {
    next(error);
  }
};

// Admin only
exports.getAllOrders = async (req, res, next) => {
  try {
    const features = new APIFeatures(Order.find(), req.query)
      .filter()
      .sort()
      .paginate();
    
    const orders = await features.query.populate('user', 'name email');
    const total = await Order.countDocuments();
    
    res.status(200).json({
      status: 'success',
      results: orders.length,
      total,
      data: {
        orders
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return next(new AppError('Order not found', 404));
    }
    
    // Update COD payment status when shipped
    if (orderStatus === 'shipped' && order.paymentMethod === 'cod') {
      order.paymentStatus = 'pending';
    }
    
    // Mark as delivered
    if (orderStatus === 'delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
      
      if (order.paymentMethod === 'cod') {
        order.paymentStatus = 'paid';
      }
    }
    
    order.orderStatus = orderStatus;
    await order.save();
    
    res.status(200).json({
      status: 'success',
      data: {
        order
      }
    });
  } catch (error) {
    next(error);
  }
};