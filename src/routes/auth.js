const { Router } = require('express');
const { body } = require('express-validator');
const { authController } = require('../controllers');
const { validateResult, authenticate } = require('../middlewares');
const { ErrorMessage } = require('../constants');

const router = Router();
router.URL_BASE = '/auth';

router.post('/', [
  body('email', ErrorMessage.STRING_DATA).isString().not().isEmpty(),
  body('password', ErrorMessage.STRING_DATA).isString().not().isEmpty(),
  validateResult,
], authController.login);

router.get('/', [
  authenticate,
], (request, response) => {
  response.status(200).json({
    user: request.user,
    permissions: request.permissions,
  });
});

module.exports = router;
