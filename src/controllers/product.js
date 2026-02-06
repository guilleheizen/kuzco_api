const log = require('../configs/logger').init(module);
const { ErrorUtils } = require('../utils');
const { productService, categoryService, brandService, productGroupService } = require('../services');
const { ExceptionCode, HttpCode, ExceptionType } = require('../constants');
const { ApiException } = require('../models');

async function save(request, response) {
  try {
    const { code: affiliateCode } = request.affiliate;
    const generatedCode = `${affiliateCode}-${request.body.code}`.toUpperCase();

    const productExists = await productService.getProductByCode({ affiliateCode, code: generatedCode });

    if (productExists) {
      const message = `Product [${generatedCode}] already exist.`;
      throw new ApiException({
        code: ExceptionCode.PRODUCT_ALREADY_EXISTS,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    const brandExists = await brandService.getBrandByCode({ affiliateCode, code: request.body.brandCode });
    if (!brandExists) {
      const message = `Brand [${request.body.brandCode}] does not exist.`;
      throw new ApiException({
        code: ExceptionCode.BRAND_NOT_FOUND,
        httpCode: HttpCode.NOT_FOUND,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    const categoryExists = await categoryService.getCategoryByCode({ affiliateCode, code: request.body.categoryCode });
    if (!categoryExists) {
      const message = `Category [${request.body.categoryCode}] does not exist.`;
      throw new ApiException({
        code: ExceptionCode.CATEGORY_NOT_FOUND,
        httpCode: HttpCode.NOT_FOUND,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    const createdProduct = await productService.save({
      affiliateCode,
      sku: request.body.sku,
      code: generatedCode,
      name: request.body.name,
      description: request.body.description,
      brandCode: request.body.brandCode,
      categoryCode: request.body.categoryCode,
      status: request.body.status,
      price: request.body.price,
      compareAtPrice: request.body.compareAtPrice,
      currency: request.body.currency,
      stock: request.body.stock,
      validFrom: request.body.validFrom,
      validTo: request.body.validTo,
    });

    if (!createdProduct) {
      const message = `Product [${generatedCode}] doesn't exist after creation.`;
      throw new ApiException({
        code: ExceptionCode.PRODUCT_NOT_CREATED,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    response.json(createdProduct);
  } catch (error) {
    log.error('Problems saving product. %s', error);
    ErrorUtils.handle('Problems saving product', error, response);
  }
}

async function getList(request, response) {
  const { code: affiliateCode } = request.affiliate;
  try {
    const result = await productService.getList({
      affiliateCode,
      brandCode: request.query.brandCode,
      categoryCode: request.query.categoryCode,
      search: request.query.search,
      order: request.query.order,
      pageSize: request.query.pageSize,
      pageNumber: request.query.pageNumber,
    });
    response.json(result);
  } catch (error) {
    log.error('Problems getting products. %s', error);
    ErrorUtils.handle('Problems getting products', error, response);
  }
}

async function getListByGroup(request, response) {
  const { code: affiliateCode } = request.affiliate;
  try {
    const { group } = request.params;
    const selectedGroup = await productGroupService.getProductGroupByCode({ affiliateCode, code: group });
    if (!selectedGroup) {
      const message = `Product group [${group}] does not exist.`;
      throw new ApiException({
        code: ExceptionCode.PRODUCT_GROUP_NOT_FOUND,
        httpCode: HttpCode.NOT_FOUND,
        type: ExceptionType.APPLICATION,
        message,
      });
    }
    let brandCode = null;
    let categoryCode = null;
    let search = null;

    if (selectedGroup.type === 'brand') {
      brandCode = selectedGroup.brandCode;
    }
    if (selectedGroup.type === 'category') {
      categoryCode = selectedGroup.categoryCode;
    }
    if (selectedGroup.type === 'search') {
      search = selectedGroup.searchQuery;
    }
    const result = await productService.getList({
      affiliateCode,
      brandCode,
      categoryCode,
      search,
      order: request.query.order,
      pageSize: request.query.pageSize,
      pageNumber: request.query.pageNumber,
    });
    response.json(result);
  } catch (error) {
    log.error('Problems getting products. %s', error);
    ErrorUtils.handle('Problems getting products', error, response);
  }
}

async function findByCode(request, response) {
  try {
    const { code } = request.params;
    const { code: affiliateCode } = request.affiliate;
    const result = await productService.getProductByCode({ affiliateCode, code });
    response.json(result);
  } catch (error) {
    log.error('Problems getting product by code. %s', error);
    ErrorUtils.handle('Problems getting product by code', error, response);
  }
}

module.exports = {
  save,
  getList,
  findByCode,
  getListByGroup,
};
