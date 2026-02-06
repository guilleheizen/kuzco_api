const { ExceptionCode, HttpCode, ExceptionType } = require('../constants');
const { ApiException } = require('../models');
const { ErrorUtils } = require('../utils');

function searchPermissions(roles, userRoles) {
  return RegExp(`^(?=.*${roles.join(')(?=.*')}).*$`).test(userRoles.join('-'));
}

const hasPermission = (...roles) => (request, response, next) => {
  try {
    if (!request.permissions) {
      throw new ApiException({
        code: ExceptionCode.ACCESS_DENIED,
        httpCode: HttpCode.UNAUTHORIZED,
        type: ExceptionType.SECURITY,
        message: 'Users permissions not allowed',
      });
    }

    if (!searchPermissions(roles, request.permissions.map((p) => p))) {
      const message = `This service need the next permissions [${roles}]`;
      throw new ApiException({
        code: ExceptionCode.ACCESS_DENIED,
        httpCode: HttpCode.UNAUTHORIZED,
        type: ExceptionType.SECURITY,
        message,
      });
    }
    return next();
  } catch (error) {
    return ErrorUtils.response({ error, response });
  }
};

module.exports = hasPermission;
