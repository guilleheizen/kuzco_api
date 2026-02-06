const { validationResult } = require('express-validator');

const validateResult = (request, response, next) => {
  const errors = validationResult(request);
  if (errors.isEmpty()) return next();

  return response.status(400).json(errors);
};

module.exports = validateResult;
