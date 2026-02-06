const { Router } = require('express');
const { query, param, body } = require('express-validator');
const { ErrorMessage } = require('../constants');
const { bannerController } = require('../controllers');
const { validateResult, verifyCredentials } = require('../middlewares');

const router = Router();
router.URL_BASE = '/banner';

router.get('/', [
  query('pageSize', ErrorMessage.INTEGER_DATA).optional({ nullable: true }).isNumeric(),
  query('pageNumber', ErrorMessage.INTEGER_DATA).optional({ nullable: true }).isNumeric(),
  query('type', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  query('order', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  query('search', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  validateResult,
  verifyCredentials,
], bannerController.getList);

router.get('/:code', [
  param('code', ErrorMessage.STRING_DATA).isString().notEmpty(),
  validateResult,
  verifyCredentials,
], bannerController.findByCode);

router.post('/', [
  body('code', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('name', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('description', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('type', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('placement', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('productGroupCode', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  body('position', ErrorMessage.NUMBER_DATA).optional({ nullable: true }).isNumeric(),
  body('validFrom', ErrorMessage.DATE_DATA).optional({ nullable: true }).isDate().notEmpty(),
  body('validTo', ErrorMessage.DATE_DATA).optional({ nullable: true }).isDate().notEmpty(),
  validateResult,
  verifyCredentials,
], bannerController.save);

module.exports = router;
