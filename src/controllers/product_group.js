const log = require('../configs/logger').init(module);
const { ErrorUtils } = require('../utils');
const { productGroupService, brandService, categoryService } = require('../services');
const { ExceptionCode, HttpCode, ExceptionType } = require('../constants');
const { ApiException } = require('../models');

async function save(request, response) {
  try {
    const { type } = request.body;
    if (type !== 'brand' && type !== 'category' && type !== 'search') {
      const message = `Product Group type [${type}] is not supported.\nSupported types are: [brand, category, search].`;
      throw new ApiException({
        code: ExceptionCode.PRODUCT_GROUP_TYPE_NOT_SUPPORTED,
        httpCode: HttpCode.BAD_REQUEST,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    const { code: affiliateCode } = request.affiliate;
    const generatedCode = `${affiliateCode}-${request.body.code}`.toUpperCase();

    const productGroupExists = await productGroupService.getProductGroupByCode({ affiliateCode, code: generatedCode });

    if (productGroupExists) {
      const message = `Product Group [${generatedCode}] already exist.`;
      throw new ApiException({
        code: ExceptionCode.PRODUCT_GROUP_ALREADY_EXISTS,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    if (type === 'brand') {
      if (!request.body.brandCode) {
        const message = 'Brand code is required.';
        throw new ApiException({
          code: ExceptionCode.BRAND_NOT_FOUND,
          httpCode: HttpCode.BAD_REQUEST,
          type: ExceptionType.APPLICATION,
          message,
        });
      }
      const brandExists = await brandService.getBrandByCode({ affiliateCode, code: request.body.brandCode });
      if (!brandExists || brandExists.active !== 1) {
        const message = `Brand [${request.body.brandCode}] doesn't exist.`;
        throw new ApiException({
          code: ExceptionCode.BRAND_NOT_FOUND,
          httpCode: HttpCode.NOT_FOUND,
          type: ExceptionType.APPLICATION,
          message,
        });
      }
    }

    if (type === 'category') {
      if (!request.body.categoryCode) {
        const message = 'Category code is required.';
        throw new ApiException({
          code: ExceptionCode.CATEGORY_NOT_FOUND,
          httpCode: HttpCode.BAD_REQUEST,
          type: ExceptionType.APPLICATION,
          message,
        });
      }
      const categoryExists = await categoryService.getCategoryByCode({ affiliateCode, code: request.body.categoryCode });
      if (!categoryExists || categoryExists.active !== 1) {
        const message = `Category [${request.body.categoryCode}] doesn't exist.`;
        throw new ApiException({
          code: ExceptionCode.CATEGORY_NOT_FOUND,
          httpCode: HttpCode.NOT_FOUND,
          type: ExceptionType.APPLICATION,
          message,
        });
      }
    }

    if (type === 'search') {
      if (!request.body.searchQuery) {
        const message = 'Search query is required.';
        throw new ApiException({
          code: ExceptionCode.SEARCH_QUERY_REQUIRED,
          httpCode: HttpCode.BAD_REQUEST,
          type: ExceptionType.APPLICATION,
          message,
        });
      }
    }

    const createdProductGroup = await productGroupService.save({
      affiliateCode,
      code: generatedCode,
      name: request.body.name,
      description: request.body.description,
      type: request.body.type,
      listCode: request.body.listCode,
      brandCode: request.body.brandCode,
      categoryCode: request.body.categoryCode,
      searchQuery: request.body.searchQuery,
      validFrom: request.body.validFrom,
      validTo: request.body.validTo,
    });

    if (!createdProductGroup) {
      const message = `Product Group [${generatedCode}] doesn't exist after creation.`;
      throw new ApiException({
        code: ExceptionCode.PRODUCT_GROUP_NOT_CREATED,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    response.json(createdProductGroup);
  } catch (error) {
    log.error('Problems saving product group. %s', error);
    ErrorUtils.handle('Problems saving product group', error, response);
  }
}

module.exports = {
  save,
};
