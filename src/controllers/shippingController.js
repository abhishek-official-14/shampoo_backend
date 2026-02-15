// src/controllers/shippingController.js
const { shiprocket, refreshShiprocketToken } = require('../config/shiprocket');
const Order = require('../models/Order');
const Shipping = require('../models/Shipping');
const AppError = require('../utils/appError');

exports.createShipment = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    
    const order = await Order.findById(orderId).populate('user');
    
    if (!order) {
      return next(new AppError('Order not found', 404));
    }
    
    if (order.orderStatus !== 'processing') {
      return next(new AppError('Order must be in processing status', 400));
    }
    
    // Prepare shipment data
    const shipmentData = {
      order_id: order.orderId,
      order_date: order.createdAt.toISOString().split('T')[0],
      pickup_location: 'Primary',
      channel_id: '',
      comment: '',
      billing_customer_name: order.user.name,
      billing_last_name: '',
      billing_address: order.shippingAddress.street,
      billing_address_2: '',
      billing_city: order.shippingAddress.city,
      billing_pincode: order.shippingAddress.zipCode,
      billing_state: order.shippingAddress.state,
      billing_country: 'India',
      billing_email: order.user.email,
      billing_phone: order.shippingAddress.phone,
      shipping_is_billing: true,
      shipping_customer_name: '',
      shipping_last_name: '',
      shipping_address: '',
      shipping_address_2: '',
      shipping_city: '',
      shipping_pincode: '',
      shipping_country: '',
      shipping_state: '',
      shipping_email: '',
      shipping_phone: '',
      order_items: order.items.map(item => ({
        name: item.name,
        sku: item.product.toString(),
        units: item.quantity,
        selling_price: item.price,
        discount: '',
        tax: '',
        hsn: 33051000
      })),
      payment_method: order.paymentMethod === 'cod' ? 'COD' : 'Prepaid',
      shipping_charges: order.shippingPrice,
      giftwrap_charges: 0,
      transaction_charges: 0,
      total_discount: 0,
      sub_total: order.itemsPrice,
      length: 10,
      breadth: 10,
      height: 10,
      weight: 0.5
    };
    
    // Create shipment in Shiprocket
    const response = await shiprocket.post('/orders/create/adhoc', shipmentData);
    
    if (!response.data || response.data.status_code !== 1) {
      // Try refreshing token and retry
      await refreshShiprocketToken();
      const retryResponse = await shiprocket.post('/orders/create/adhoc', shipmentData);
      
      if (!retryResponse.data || retryResponse.data.status_code !== 1) {
        throw new AppError('Failed to create shipment', 500);
      }
      
      var shipment = retryResponse.data;
    } else {
      var shipment = response.data;
    }
    
    // Save shipping details
    const shipping = await Shipping.create({
      order: order._id,
      shiprocketOrderId: shipment.order_id,
      shiprocketShipmentId: shipment.shipment_id,
      awbCode: shipment.awb_code,
      courierName: shipment.courier_name,
      trackingUrl: shipment.tracking_url,
      status: 'created'
    });
    
    // Update order with tracking info
    order.trackingId = shipment.awb_code;
    order.shippingProvider = shipment.courier_name;
    order.trackingUrl = shipment.tracking_url;
    order.orderStatus = 'shipped';
    await order.save();
    
    res.status(201).json({
      status: 'success',
      data: {
        shipping,
        order
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getTrackingInfo = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    
    const shipping = await Shipping.findOne({ order: orderId });
    
    if (!shipping) {
      return next(new AppError('Shipping details not found', 404));
    }
    
    // Get tracking info from Shiprocket
    const response = await shiprocket.get(`/courier/track/awb/${shipping.awbCode}`);
    
    res.status(200).json({
      status: 'success',
      data: {
        shipping,
        tracking: response.data
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.updateShippingStatus = async (req, res, next) => {
  try {
    const { shippingId } = req.params;
    const { status } = req.body;
    
    const shipping = await Shipping.findByIdAndUpdate(
      shippingId,
      { status },
      { new: true }
    );
    
    if (!shipping) {
      return next(new AppError('Shipping not found', 404));
    }
    
    // Update order status based on shipping status
    if (status === 'delivered') {
      await Order.findByIdAndUpdate(shipping.order, {
        orderStatus: 'delivered',
        isDelivered: true,
        deliveredAt: Date.now()
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: {
        shipping
      }
    });
  } catch (error) {
    next(error);
  }
};