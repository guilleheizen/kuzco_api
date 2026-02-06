const { Router } = require('express');
const { remoteController } = require('../controllers');
const { verifyCredentials } = require('../middlewares');

const router = Router();
router.URL_BASE = '/remote';

router.get('/', [
  verifyCredentials,
], remoteController.find);

module.exports = router;
