const log = require('../configs/logger').init(module);
const { ErrorUtils } = require('../utils');
const { bannerService, productGroupService } = require('../services');
const { ExceptionCode, HttpCode, ExceptionType } = require('../constants');
const { ApiException } = require('../models');

async function save(request, response) {
  try {
    const { code: affiliateCode } = request.affiliate;
    const generatedCode = `${affiliateCode}-${request.body.code}`.toUpperCase();

    const bannerExists = await bannerService.getBannerByCode({ affiliateCode, code: generatedCode });

    if (bannerExists) {
      const message = `Banner [${generatedCode}] already exist.`;
      throw new ApiException({
        code: ExceptionCode.BANNER_ALREADY_EXISTS,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    const productGroupExists = await productGroupService.getProductGroupByCode({
      affiliateCode,
      code: request.body.productGroupCode,
    });

    if (!productGroupExists) {
      const message = `Product Group [${request.body.productGroupCode}] doesn't exist.`;
      throw new ApiException({
        code: ExceptionCode.PRODUCT_GROUP_NOT_FOUND,
        httpCode: HttpCode.NOT_FOUND,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    const createdBanner = await bannerService.save({
      affiliateCode,
      code: generatedCode,
      name: request.body.name,
      description: request.body.description,
      type: request.body.type,
      placement: request.body.placement,
      productGroupCode: request.body.productGroupCode,
      position: request.body.position ?? 100,
      validFrom: request.body.validFrom,
      validTo: request.body.validTo,
    });

    if (!createdBanner) {
      const message = `Banner [${generatedCode}] doesn't exist after creation.`;
      throw new ApiException({
        code: ExceptionCode.BANNER_NOT_CREATED,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    response.json(createdBanner);
  } catch (error) {
    log.error('Problems saving banner. %s', error);
    ErrorUtils.handle('Problems saving banner', error, response);
  }
}

async function getList(request, response) {
  const { code: affiliateCode } = request.affiliate;
  try {
    const result = await bannerService.getList({
      affiliateCode,
      type: request.query.type,
      search: request.query.search,
      order: request.query.order,
      pageSize: request.query.pageSize,
      pageNumber: request.query.pageNumber,
    });
    response.json(result);
  } catch (error) {
    log.error('Problems getting banners. %s', error);
    ErrorUtils.handle('Problems getting banners ', error, response);
  }
}

async function findByCode(request, response) {
  try {
    const { code } = request.params;
    const { code: affiliateCode } = request.affiliate;
    const result = await bannerService.getBannerByCode({ affiliateCode, code });
    response.json(result);
  } catch (error) {
    log.error('Problems getting banner by code. %s', error);
    ErrorUtils.handle('Problems getting banner by code', error, response);
  }
}

module.exports = {
  save,
  getList,
  findByCode,
};
