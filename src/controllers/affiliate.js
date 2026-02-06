const log = require('../configs/logger').init(module);
const { ErrorUtils } = require('../utils');
const { affiliateService } = require('../services');
const { ExceptionCode, HttpCode, ExceptionType } = require('../constants');
const { ApiException } = require('../models');

async function save(request, response) {
  try {
    const { code } = request.body;

    if (code.length !== 4) {
      const message = `Affiliate [${code}] must have a code length of 4 characters.`;
      throw new ApiException({
        code: ExceptionCode.AFFILIATE_INVALID_CODE_LENGTH,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    const affiliateExist = await affiliateService.getAffiliateByCode(code);

    if (affiliateExist) {
      const message = `Affiliate [${code}] already exist.`;
      throw new ApiException({
        code: ExceptionCode.AFFILIATE_ALREADY_EXISTS,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    const createdAffiliate = await affiliateService.save(request.body);

    if (!createdAffiliate) {
      const message = `Affiliate [${code}] doesn't exist after creation.`;
      throw new ApiException({
        code: ExceptionCode.AFFILIATE_NOT_CREATED,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    response.json(createdAffiliate);
  } catch (error) {
    log.error('Problems saving affiliate. %s', error);
    ErrorUtils.handle('Problems saving affiliate', error, response);
  }
}

module.exports = {
  save,
};
