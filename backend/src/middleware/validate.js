/**
 * Validation Middleware
 * Uses express-validator to validate request data
 */
const { validationResult } = require("express-validator");

const validate = (validations) => {
  return async (req, res, next) => {
    // Run all validations
    await Promise.all(validations.map((validation) => validation.run(req)));

    // Check for errors
    const errors = validationResult(req);

    if (errors.isEmpty()) {
      return next();
    }

    // Format and return errors
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      error: "Validation failed",
      details: formattedErrors,
    });
  };
};

module.exports = validate;
