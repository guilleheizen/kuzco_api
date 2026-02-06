const { apiExceptionAdapter } = require('../adapters');
const { HttpCode } = require('../constants');
const { ApiException } = require('../models/index');

class ErrorUtils {
  static handle(message, error, response) {
    if (error instanceof ApiException) {
      response.status(error.httpCode).json(error.toJson());
      return;
    }

    if (error.response) {
      const apiException = apiExceptionAdapter.convert(error.response);
      response.status(apiException.httpCode).json(apiException.toJson());
      return;
    }

    const exception = new ApiException({ message });
    response.status(HttpCode.INTERNAL_SERVER_ERROR).json(exception.toJson());
  }

  static response({ message = '', error, response }) {
    ErrorUtils.handle(message, error, response);
  }
}

module.exports = ErrorUtils;
