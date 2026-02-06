const { Router } = require('express');
const { body } = require('express-validator');
const { ErrorMessage } = require('../constants');
const { productGroupController } = require('../controllers');
const { validateResult, verifyCredentials } = require('../middlewares');

const router = Router();
router.URL_BASE = '/product-group';
router.post('/', [
  body('code', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('name', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('description', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('type', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('listCode', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString().notEmpty(),
  body('brandCode', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString().notEmpty(),
  body('categoryCode', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString().notEmpty(),
  body('searchQuery', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString().notEmpty(),
  body('validFrom', ErrorMessage.DATE_DATA).optional({ nullable: true }).isDate().notEmpty(),
  body('validTo', ErrorMessage.DATE_DATA).optional({ nullable: true }).isDate().notEmpty(),
  validateResult,
  verifyCredentials,
], productGroupController.save);

module.exports = router;
