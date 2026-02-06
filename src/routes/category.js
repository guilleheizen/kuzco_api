const { Router } = require('express');
const { query, param, body } = require('express-validator');
const { ErrorMessage } = require('../constants');
const { categoryController } = require('../controllers');
const { validateResult, verifyCredentials } = require('../middlewares');

const router = Router();
router.URL_BASE = '/category';

router.get('/', [
  query('pageSize', ErrorMessage.INTEGER_DATA).optional({ nullable: true }).isNumeric(),
  query('pageNumber', ErrorMessage.INTEGER_DATA).optional({ nullable: true }).isNumeric(),
  query('order', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  query('search', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  validateResult,
  verifyCredentials,
], categoryController.getList);

router.get('/:code', [
  param('code', ErrorMessage.STRING_DATA).isString().notEmpty(),
  validateResult,
  verifyCredentials,
], categoryController.findByCode);

router.post('/', [
  body('code', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('name', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('description', ErrorMessage.STRING_DATA).isString().optional(),
  body('parentCode', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  validateResult,
  verifyCredentials,
], categoryController.save);

module.exports = router;
