const log = require('../configs/logger').init(module);
const { ErrorUtils } = require('../utils');
const { brandService } = require('../services');
const { ExceptionCode, HttpCode, ExceptionType } = require('../constants');
const { ApiException } = require('../models');

async function save(request, response) {
  try {
    const { code: affiliateCode } = request.affiliate;
    const generatedCode = `${affiliateCode}-${request.body.code}`.toUpperCase();

    const brandExists = await brandService.getBrandByCode({ affiliateCode, code: generatedCode });

    if (brandExists) {
      const message = `Brand [${generatedCode}] already exist.`;
      throw new ApiException({
        code: ExceptionCode.BRAND_ALREADY_EXISTS,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    const createdBrand = await brandService.save({
      affiliateCode,
      code: generatedCode,
      name: request.body.name,
      description: request.body.description,
    });

    if (!createdBrand) {
      const message = `Brand [${generatedCode}] doesn't exist after creation.`;
      throw new ApiException({
        code: ExceptionCode.BRAND_NOT_CREATED,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    response.json(createdBrand);
  } catch (error) {
    log.error('Problems saving brand. %s', error);
    ErrorUtils.handle('Problems saving brand', error, response);
  }
}

async function getList(request, response) {
  const { code: affiliateCode } = request.affiliate;
  try {
    const result = await brandService.getList({
      affiliateCode,
      search: request.query.search,
      order: request.query.order,
      pageSize: request.query.pageSize,
      pageNumber: request.query.pageNumber,
    });
    response.json(result);
  } catch (error) {
    log.error('Problems getting brands. %s', error);
    ErrorUtils.handle('Problems getting brands', error, response);
  }
}

async function findByCode(request, response) {
  try {
    const { code } = request.params;
    const { code: affiliateCode } = request.affiliate;
    const result = await brandService.getBrandByCode({ affiliateCode, code });
    response.json(result);
  } catch (error) {
    log.error('Problems getting brand by code. %s', error);
    ErrorUtils.handle('Problems getting brand by code', error, response);
  }
}

module.exports = {
  save,
  getList,
  findByCode,
};
