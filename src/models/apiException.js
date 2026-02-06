const { ExceptionCode, ExceptionType, HttpCode } = require('../constants');

class ApiException extends Error {
  constructor({
    code = ExceptionCode.UNEXPECTED_ERROR,
    httpCode = HttpCode.INTERNAL_SERVER_ERROR,
    type = ExceptionType.INTERNAL,
    message = '',
  }) {
    super(message);
    this.code = code;
    this.httpCode = httpCode;
    this.message = message;
    this.type = type;
  }

  toJson() {
    return {
      code: this.code,
      message: this.message,
      type: this.type,
    };
  }
}

module.exports = ApiException;
