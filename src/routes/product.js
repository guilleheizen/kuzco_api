const { Router } = require('express');
const { body, query, param } = require('express-validator');
const { ErrorMessage } = require('../constants');
const { productController } = require('../controllers');
const { verifyCredentials, validateResult } = require('../middlewares');

const router = Router();
router.URL_BASE = '/product';

router.get('/', [
  query('pageSize', ErrorMessage.INTEGER_DATA).optional({ nullable: true }).isNumeric(),
  query('pageNumber', ErrorMessage.INTEGER_DATA).optional({ nullable: true }).isNumeric(),
  query('brandCode', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  query('categoryCode', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  query('search', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  query('order', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  validateResult,
  verifyCredentials,
], productController.getList);

router.get('/group/:group', [
  query('pageSize', ErrorMessage.INTEGER_DATA).optional({ nullable: true }).isNumeric(),
  query('pageNumber', ErrorMessage.INTEGER_DATA).optional({ nullable: true }).isNumeric(),
  query('order', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  validateResult,
  verifyCredentials,
], productController.getListByGroup);

router.post('/', [
  body('sku', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('code', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('name', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('description', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('brandCode', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('categoryCode', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('status', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('price', ErrorMessage.NUMBER_DATA).isNumeric().notEmpty(),
  body('compareAtPrice', ErrorMessage.NUMBER_DATA).optional({ nullable: true }).isNumeric(),
  body('currency', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('stock', ErrorMessage.NUMBER_DATA).isNumeric().notEmpty(),
  body('validFrom', ErrorMessage.DATE_DATA).optional({ nullable: true }).isDate(),
  body('validTo', ErrorMessage.DATE_DATA).optional({ nullable: true }).isDate(),
  validateResult,
  verifyCredentials,
], productController.save);

router.get('/:code', [
  param('code', ErrorMessage.STRING_DATA).isString().notEmpty(),
  validateResult,
  verifyCredentials,
], productController.findByCode);

module.exports = router;
