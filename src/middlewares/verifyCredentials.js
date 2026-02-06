const { ExceptionCode, HttpCode, ExceptionType } = require('../constants');
const { ApiException } = require('../models');
const { ErrorUtils, CryptoUtils } = require('../utils');
const log = require('../configs/logger').init(module);
const { affiliateService } = require('../services');

const verifyCredentials = async (request, response, next) => {
  const privateKey = request.header('KZ-privateKey');
  const publicKey = request.header('KZ-publicKey');
  const version = request.header('KZ-version');
  const platform = request.header('KZ-platform');

  if (!privateKey) {
    const message = 'KZ-privateKey is mandatory';
    const error = new ApiException({
      code: ExceptionCode.PRIVATE_KEY_NOT_FOUND,
      httpCode: HttpCode.UNAUTHORIZED,
      type: ExceptionType.SECURITY,
      message,
    });
    return ErrorUtils.response({ error, response });
  }

  if (!publicKey) {
    const message = 'KZ-publicKey is mandatory';
    const error = new ApiException({
      code: ExceptionCode.PUBLIC_KEY_NOT_FOUND,
      httpCode: HttpCode.UNAUTHORIZED,
      type: ExceptionType.SECURITY,
      message,
    });
    return ErrorUtils.response({ error, response });
  }

  if (!version) {
    const message = 'KZ-version is mandatory';
    const error = new ApiException({
      code: ExceptionCode.VERSION_NOT_FOUND,
      httpCode: HttpCode.UNAUTHORIZED,
      type: ExceptionType.SECURITY,
      message,
    });
    return ErrorUtils.response({ error, response });
  }

  if (!platform) {
    const message = 'KZ-platform is mandatory';
    const error = new ApiException({
      code: ExceptionCode.PLATFORM_NOT_FOUND,
      httpCode: HttpCode.UNAUTHORIZED,
      type: ExceptionType.SECURITY,
      message,
    });
    return ErrorUtils.response({ error, response });
  }

  try {
    const affiliate = await affiliateService.getAffiliateByPublicKey(publicKey);

    if (!affiliate) {
      const error = new ApiException({
        code: ExceptionCode.CLIENT_NOT_FOUND,
        httpCode: HttpCode.UNAUTHORIZED,
        type: ExceptionType.SECURITY,
        message: 'Client not found',
      });
      return ErrorUtils.response({ error, response });
    }
    if (affiliate.validFrom && new Date(affiliate.validFrom) > new Date()) {
      const error = new ApiException({
        code: ExceptionCode.CLIENT_NOT_AVALIABLE_YET,
        httpCode: HttpCode.UNAUTHORIZED,
        type: ExceptionType.SECURITY,
        message: 'Client not available yet',
      });
      return ErrorUtils.response({ error, response });
    }

    if (affiliate.validTo && new Date(affiliate.validTo) < new Date()) {
      const error = new ApiException({
        code: ExceptionCode.CLIENT_NOT_AVALIABLE_ANYMORE,
        httpCode: HttpCode.UNAUTHORIZED,
        type: ExceptionType.SECURITY,
        message: 'Client not available anymore',
      });
      return ErrorUtils.response({ error, response });
    }

    const isPrivateKeyValid = CryptoUtils.verifyPrivateKey(privateKey, affiliate.privateKeyHash);

    if (!isPrivateKeyValid) {
      log.warn('Is private key valid: %s', isPrivateKeyValid);
      const error = new ApiException({
        code: ExceptionCode.INVALID_CREDENTIALS,
        httpCode: HttpCode.UNAUTHORIZED,
        type: ExceptionType.SECURITY,
        message: 'Invalid credentials',
      });
      return ErrorUtils.response({ error, response });
    }

    request.affiliate = affiliate;
    request.version = version;
    request.platform = platform;

    return next();
  } catch (error) {
    log.error('Exception in credentials. %s', error);
    const exception = new ApiException({
      code: ExceptionCode.CLIENT_NOT_FOUND,
      httpCode: HttpCode.UNAUTHORIZED,
      type: ExceptionType.SECURITY,
      message: 'Client not found',
    });
    return ErrorUtils.response({ exception, response });
  }
};

module.exports = verifyCredentials;
