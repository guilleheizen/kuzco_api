const { ExceptionCode, ExceptionType, HttpCode } = require('../constants');
const { ApiException } = require('../models');

function convert(externalApiResponse) {
  const { status, data: { code, message, type } } = externalApiResponse;

  if (code === 'a1001') {
    return new ApiException({
      code: ExceptionCode.INVALID_PASSWORD,
      type: ExceptionType.SECURITY,
      httpCode: HttpCode.UNAUTHORIZED,
      message: 'Password is invalid',
    });
  }

  if (code === 'a1011') {
    return new ApiException({
      code: ExceptionCode.USER_BLOCKED,
      type: ExceptionType.SECURITY,
      httpCode: HttpCode.UNAUTHORIZED,
      message: 'User blocked',
    });
  }

  return new ApiException({
    httpCode: status,
    message,
    code,
    type,
  });
}

module.exports = {
  convert,
};
