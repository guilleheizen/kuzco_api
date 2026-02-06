const bcrypt = require('bcryptjs');
const log = require('../configs/logger').init(module);
const { ExceptionCode, HttpCode, ExceptionType } = require('../constants');
const { ApiException } = require('../models');
const { authService, rolesService, permissionRoleService } = require('../services');
const { ErrorUtils, CryptoUtils } = require('../utils');

async function login(request, response) {
  try {
    const { email, password } = request.body;
    const encryptedPassword = await CryptoUtils.passwordToCompare(password);
    const user = await authService.findById(email);
    if (user == null) {
      const message = `User with value [${email}] not exists`;
      throw new ApiException({
        code: ExceptionCode.USER_NOT_FOUND,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }
    const isMatch = await bcrypt.compare(encryptedPassword, user.password);

    if (!isMatch) {
      const message = 'User and password doesn\'t match';
      throw new ApiException({
        code: ExceptionCode.INVALID_USER_CREDENTIALS,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }
    const token = CryptoUtils.generateJWT({ name: user.name, email: user.email, roleId: user.roleId });
    const role = await rolesService.findById(user.roleId);

    if (role == null) {
      log.error('Exception in role validation. %s');
      throw new ApiException({
        code: ExceptionCode.ROLE_NOT_FOUND,
        httpCode: HttpCode.UNAUTHORIZED,
        type: ExceptionType.SECURITY,
        message: 'Invalid Role.',
      });
    }

    const permissions = (await permissionRoleService.findByRoleId(user.roleId)).map((p) => p.value);
    const newUser = {
      name: user.name,
      email: user.email,
      role: {
        id: role.id,
        name: role.name,
      },
    };
    response.send({ token, user: newUser, permissions });
  } catch (error) {
    log.error('Login failed. %s', error);
    ErrorUtils.handle('Login failed.', error, response);
  }
}

module.exports = {
  login,
};
