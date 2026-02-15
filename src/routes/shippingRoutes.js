// src/routes/shippingRoutes.js
const express = require('express');
const { 
  createShipment, 
  getTrackingInfo, 
  updateShippingStatus 
} = require('../controllers/shippingController');
const { protect, restrictTo } = require('../middlewares/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

/**
 * @swagger
 * /api/v1/shipping/tracking/{orderId}:
 *   get:
 *     summary: Get tracking information
 *     tags: [Shipping]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tracking information retrieved successfully
 */
router.get('/tracking/:orderId', getTrackingInfo);

// Admin routes
router.use(restrictTo('admin'));

/**
 * @swagger
 * /api/v1/shipping/create/{orderId}:
 *   post:
 *     summary: Create shipment (Admin only)
 *     tags: [Shipping]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Shipment created successfully
 */
router.post('/create/:orderId', createShipment);

/**
 * @swagger
 * /api/v1/shipping/{shippingId}/status:
 *   patch:
 *     summary: Update shipping status (Admin only)
 *     tags: [Shipping]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: shippingId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [created, picked, in_transit, delivered, cancelled]
 *     responses:
 *       200:
 *         description: Shipping status updated successfully
 */
router.patch('/:shippingId/status', updateShippingStatus);

module.exports = router;