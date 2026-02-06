const { Router } = require('express');
const { body } = require('express-validator');
const { ErrorMessage } = require('../constants');
const { fileController } = require('../controllers');
const { validateResult, fileExist, validateImage, verifyCredentials } = require('../middlewares');
const { UploadUtils } = require('../utils');

const router = Router();
router.URL_BASE = '/file';

router.post('/image', [
  UploadUtils.configImage().single('image'),
  fileExist('image'),
  validateImage('image'),
  body('name', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('description', ErrorMessage.STRING_DATA).isString().notEmpty(),
  body('relatedTo', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  body('relatedCode', ErrorMessage.STRING_DATA).optional({ nullable: true }).isString(),
  validateResult,
  verifyCredentials,
], fileController.saveImage);

// router.get('/', [
//   query('pageSize', ErrorMessage.INTEGER_DATA).isNumeric().optional(),
//   query('pageNumber', ErrorMessage.INTEGER_DATA).isNumeric().optional(),
//   query('search', ErrorMessage.STRING_DATA).isString().optional(),
//   query('order', ErrorMessage.STRING_DATA).isString().optional(),
//   validateResult,
//   hasPermission(permissionConstants.FILES_VISUALIZE),
// ], filesController.find);

// router.put('/image/:id', [
//   UploadUtils.configImage().single('image'),
//   fileExist('image'),
//   validateImage('image'),
//   param('id', ErrorMessage.INTEGER_DATA).isNumeric().notEmpty(),
//   validateResult,
//   hasPermission(permissionConstants.FILES_EDIT),
// ], filesController.updateImage);

// router.put('/:id', [
//   param('id', ErrorMessage.INTEGER_DATA).isNumeric().notEmpty(),
//   body('name', ErrorMessage.STRING_DATA).isString().notEmpty(),
//   body('description', ErrorMessage.STRING_DATA).isString().notEmpty(),
//   validateResult,
//   hasPermission(permissionConstants.FILES_EDIT),
// ], filesController.update);

// router.delete('/:id', [
//   param('id', ErrorMessage.INTEGER_DATA).isNumeric().notEmpty(),
//   validateResult,
//   hasPermission(permissionConstants.FILES_REMOVE),
// ], filesController.remove);

module.exports = router;
