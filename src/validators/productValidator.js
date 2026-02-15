// src/validators/productValidator.js
const { body } = require('express-validator');

exports.createProductValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ max: 100 })
    .withMessage('Product name cannot exceed 100 characters'),
  
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Product description is required')
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn(['shampoo', 'conditioner', 'hair-oil', 'serum', 'mask', 'combo'])
    .withMessage('Invalid category'),
  
  body('stock')
    .notEmpty()
    .withMessage('Stock quantity is required')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
  
  body('hairType')
    .optional()
    .isArray()
    .withMessage('Hair type must be an array'),
  
  body('ingredients')
    .optional()
    .isArray()
    .withMessage('Ingredients must be an array')
];