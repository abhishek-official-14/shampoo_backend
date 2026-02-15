// src/models/Shipping.js
const mongoose = require('mongoose');

const shippingSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    unique: true
  },
  shiprocketOrderId: {
    type: String
  },
  shiprocketShipmentId: {
    type: String
  },
  awbCode: {
    type: String
  },
  courierName: {
    type: String
  },
  trackingUrl: {
    type: String
  },
  status: {
    type: String,
    enum: ['created', 'picked', 'in_transit', 'delivered', 'cancelled'],
    default: 'created'
  },
  pickupScheduledDate: {
    type: Date
  },
  estimatedDeliveryDate: {
    type: Date
  },
  actualDeliveryDate: {
    type: Date
  },
  shippingLabel: {
    type: String
  },
  manifestUrl: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

shippingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Shipping = mongoose.model('Shipping', shippingSchema);

module.exports = Shipping;