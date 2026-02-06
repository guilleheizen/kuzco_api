const log = require('../configs/logger').init(module);
const { ErrorUtils } = require('../utils');
const { categoryService } = require('../services');
const { ExceptionCode, HttpCode, ExceptionType } = require('../constants');
const { ApiException } = require('../models');

async function save(request, response) {
  try {
    const { code: affiliateCode } = request.affiliate;
    const generatedCode = `${affiliateCode}-${request.body.code}`.toUpperCase();

    const categoryExist = await categoryService.getCategoryByCode({ affiliateCode, code: generatedCode });
    log.warn(`Category [${generatedCode}] already exists for affiliate [${affiliateCode}]`);

    if (categoryExist) {
      const message = `Category [${generatedCode}] already exist.`;
      throw new ApiException({
        code: ExceptionCode.CATEGORY_ALREADY_EXISTS,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    const parentCategoryCode = request.body.parentCode;

    if (parentCategoryCode != null) {
      const parentCategory = await categoryService.getCategoryByCode({ affiliateCode, code: parentCategoryCode });

      if (!parentCategory) {
        const message = `parentCategory [${request.body.parentCode}] doesn't exist.`;
        throw new ApiException({
          code: ExceptionCode.PARENT_CATEGORY_NOT_FOUND,
          httpCode: HttpCode.CONFLICT,
          type: ExceptionType.APPLICATION,
          message,
        });
      }
    }

    const createdCategory = await categoryService.save({
      affiliateCode,
      code: generatedCode,
      name: request.body.name,
      description: request.body.description,
      parentCode: parentCategoryCode,
    });

    if (!createdCategory) {
      const message = `Category [${generatedCode}] doesn't exist after creation.`;
      throw new ApiException({
        code: ExceptionCode.CATEGORY_NOT_CREATED,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    response.json(createdCategory);
  } catch (error) {
    log.error('Problems saving category. %s', error);
    ErrorUtils.handle('Problems saving category', error, response);
  }
}

async function getList(request, response) {
  const { code: affiliateCode } = request.affiliate;
  try {
    const result = await categoryService.getList({
      affiliateCode,
      search: request.query.search,
      order: request.query.order,
      pageSize: request.query.pageSize,
      pageNumber: request.query.pageNumber,
    });
    response.json(result);
  } catch (error) {
    log.error('Problems getting categories. %s', error);
    ErrorUtils.handle('Problems getting categories ', error, response);
  }
}

async function findByCode(request, response) {
  try {
    const { code } = request.params;
    const { code: affiliateCode } = request.affiliate;
    const result = await categoryService.getCategoryByCode({ affiliateCode, code });
    response.json(result);
  } catch (error) {
    log.error('Problems getting category by code. %s', error);
    ErrorUtils.handle('Problems getting category by code', error, response);
  }
}

module.exports = {
  save,
  getList,
  findByCode,
};
