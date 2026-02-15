// src/validators/index.js
const authValidator = require('./authValidator');
const productValidator = require('./productValidator');
const orderValidator = require('./orderValidator');

module.exports = {
  authValidator,
  productValidator,
  orderValidator
};