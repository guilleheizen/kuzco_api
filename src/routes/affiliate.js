const { Router } = require('express');
const { body } = require('express-validator');
const { ErrorMessage } = require('../constants');
const { affiliateController } = require('../controllers');
const { validateResult } = require('../middlewares');

const router = Router();
router.URL_BASE = '/affiliate';

router.post('/', [
  body('code', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('name', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('description', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('logo', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  body('validFrom', ErrorMessage.DATE_DATA).optional({ nullable: true }).isDate(),
  body('validTo', ErrorMessage.DATE_DATA).optional({ nullable: true }).isDate(),
  validateResult,
], affiliateController.save);

module.exports = router;
