const { ExceptionCode, HttpCode, ExceptionType } = require('../constants');
const { ApiException } = require('../models');
const { permissionRoleService, rolesService } = require('../services');
const { ErrorUtils, CryptoUtils } = require('../utils');
const log = require('../configs/logger').init(module);

const authenticate = async (request, response, next) => {
  const token = request.header('KZ-AccessToken');

  if (!token) {
    const message = 'KZ-AccessToken is mandatory';
    const error = new ApiException({
      code: ExceptionCode.TOKEN_NOT_FOUND,
      httpCode: HttpCode.UNAUTHORIZED,
      type: ExceptionType.SECURITY,
      message,
    });
    return ErrorUtils.response({ error, response });
  }

  try {
    const user = await CryptoUtils.validateJWT(token);
    if (user == null) {
      log.error('Exception in access token validation. %s');
      const exception = new ApiException({
        code: ExceptionCode.INVALID_TOKEN,
        httpCode: HttpCode.UNAUTHORIZED,
        type: ExceptionType.SECURITY,
        message: 'Invalid access token.',
      });
      return ErrorUtils.response({ error: exception, response });
    }
    const role = await rolesService.findById(user.roleId);

    if (role == null) {
      log.error('Exception in role validation. %s');
      const exception = new ApiException({
        code: ExceptionCode.ROLE_NOT_FOUND,
        httpCode: HttpCode.UNAUTHORIZED,
        type: ExceptionType.SECURITY,
        message: 'Invalid Role.',
      });
      return ErrorUtils.response({ error: exception, response });
    }
    request.user = {
      name: user.name,
      email: user.email,
      role: {
        id: role.id,
        name: role.name,
      },
    };
    request.permissions = (await permissionRoleService.findByRoleId(user.roleId)).map((p) => p.value);
    return next();
  } catch (error) {
    log.error('Exception in access token validation. %s', error);
    const exception = new ApiException({
      code: ExceptionCode.INVALID_TOKEN,
      httpCode: HttpCode.UNAUTHORIZED,
      type: ExceptionType.SECURITY,
      message: 'Invalid access token.',
    });
    return ErrorUtils.response({ error: exception, response });
  }
};

module.exports = authenticate;
