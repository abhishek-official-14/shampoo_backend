// src/middlewares/validation.js

const { validationResult } = require("express-validator");
const AppError = require("../utils/appError");

const validate = (validations) => {
  return async (req, res, next) => {
    // run all validators
    await Promise.all(validations.map((v) => v.run(req)));

    const errors = validationResult(req);

    if (errors.isEmpty()) {
      return next();
    }

    const extractedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg
    }));

    return next(
      new AppError("Validation failed", 422, extractedErrors)
    );
  };
};

module.exports = { validate };
