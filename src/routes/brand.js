const { Router } = require('express');
const { body, query, param } = require('express-validator');
const { ErrorMessage } = require('../constants');
const { brandController } = require('../controllers');
const { validateResult, verifyCredentials } = require('../middlewares');

const router = Router();
router.URL_BASE = '/brand';

router.get('/', [
  query('pageSize', ErrorMessage.INTEGER_DATA).optional({ nullable: true }).isNumeric(),
  query('pageNumber', ErrorMessage.INTEGER_DATA).optional({ nullable: true }).isNumeric(),
  query('order', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  query('search', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  validateResult,
  verifyCredentials,
], brandController.getList);

router.get('/:code', [
  param('code', ErrorMessage.STRING_DATA).isString().notEmpty(),
  validateResult,
  verifyCredentials,
], brandController.findByCode);

router.post('/', [
  body('code', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('name', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('description', ErrorMessage.STRING_DATA).isString().notEmpty(),
  validateResult,
  verifyCredentials,
], brandController.save);

module.exports = router;
