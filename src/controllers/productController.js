// // src/controllers/productController.js
// const Product = require('../models/Product');
// const APIFeatures = require('../utils/apiFeatures');
// const AppError = require('../utils/appError');

// /**
//  * @swagger
//  * components:
//  *   schemas:
//  *     Product:
//  *       type: object
//  *       required:
//  *         - name
//  *         - description
//  *         - price
//  *         - category
//  *         - stock
//  *       properties:
//  *         name:
//  *           type: string
//  *         description:
//  *           type: string
//  *         price:
//  *           type: number
//  *         category:
//  *           type: string
//  *           enum: [shampoo, conditioner, hair-oil, serum, mask, combo]
//  *         stock:
//  *           type: number
//  */

// exports.createProduct = async (req, res, next) => {
//   try {
//     const product = await Product.create(req.body);
    
//     res.status(201).json({
//       status: 'success',
//       data: {
//         product
//       }
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// exports.getAllProducts = async (req, res, next) => {
//   try {
//     const features = new APIFeatures(Product.find(), req.query)
//       .filter()
//       .search()
//       .sort()
//       .limitFields()
//       .paginate();
    
//     const products = await features.query;
    
//     // Get total count for pagination
//     const total = await Product.countDocuments();
    
//     res.status(200).json({
//       status: 'success',
//       results: products.length,
//       total,
//       data: {
//         products
//       }
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// exports.getProduct = async (req, res, next) => {
//   try {
//     const product = await Product.findById(req.params.id);
    
//     if (!product) {
//       return next(new AppError('No product found with that ID', 404));
//     }
    
//     res.status(200).json({
//       status: 'success',
//       data: {
//         product
//       }
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// exports.updateProduct = async (req, res, next) => {
//   try {
//     const product = await Product.findByIdAndUpdate(
//       req.params.id,
//       req.body,
//       {
//         new: true,
//         runValidators: true
//       }
//     );
    
//     if (!product) {
//       return next(new AppError('No product found with that ID', 404));
//     }
    
//     res.status(200).json({
//       status: 'success',
//       data: {
//         product
//       }
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// exports.deleteProduct = async (req, res, next) => {
//   try {
//     const product = await Product.findByIdAndDelete(req.params.id);
    
//     if (!product) {
//       return next(new AppError('No product found with that ID', 404));
//     }
    
//     res.status(204).json({
//       status: 'success',
//       data: null
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// exports.getFeaturedProducts = async (req, res, next) => {
//   try {
//     const products = await Product.find({ isFeatured: true }).limit(10);
    
//     res.status(200).json({
//       status: 'success',
//       results: products.length,
//       data: {
//         products
//       }
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// src/controllers/productController.js














const Product = require("../models/Product");
const APIFeatures = require("../utils/apiFeatures");
const AppError = require("../utils/appError");

// =======================
// CREATE PRODUCT (ADMIN)
// =======================
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);

    return res.status(201).json({
      status: "success",
      data: {
        product
      }
    });
  } catch (error) {
    return next(error);
  }
};

// =======================
// GET ALL PRODUCTS
// =======================
exports.getAllProducts = async (req, res, next) => {
  try {
    const features = new APIFeatures(Product.find(), req.query)
      .filter()
      .search()
      .sort()
      .limitFields()
      .paginate();

    const products = await features.query;
    const total = await Product.countDocuments();

    return res.status(200).json({
      status: "success",
      results: products.length,
      total,
      data: {
        products
      }
    });
  } catch (error) {
    return next(error);
  }
};

// =======================
// GET SINGLE PRODUCT
// =======================
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return next(new AppError("No product found with that ID", 404));
    }

    return res.status(200).json({
      status: "success",
      data: {
        product
      }
    });
  } catch (error) {
    return next(error);
  }
};

// =======================
// UPDATE PRODUCT (ADMIN)
// =======================
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      return next(new AppError("No product found with that ID", 404));
    }

    return res.status(200).json({
      status: "success",
      data: {
        product
      }
    });
  } catch (error) {
    return next(error);
  }
};

// =======================
// DELETE PRODUCT (ADMIN)
// =======================
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return next(new AppError("No product found with that ID", 404));
    }

    return res.status(204).json({
      status: "success",
      data: null
    });
  } catch (error) {
    return next(error);
  }
};

// =======================
// FEATURED PRODUCTS
// =======================
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isFeatured: true }).limit(10);

    return res.status(200).json({
      status: "success",
      results: products.length,
      data: {
        products
      }
    });
  } catch (error) {
    return next(error);
  }
};
