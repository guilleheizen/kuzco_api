const { Router } = require('express');
const { discoveryController } = require('../controllers');
const { verifyCredentials } = require('../middlewares');

const router = Router();
router.URL_BASE = '/discovery';

router.get('/', [
  verifyCredentials,
], discoveryController.getServices);

module.exports = router;
