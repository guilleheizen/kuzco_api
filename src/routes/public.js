const { Router } = require('express');
const { publicController } = require('../controllers');

const router = Router();
router.URL_BASE = '/public';

router.get('/image/:hash?', [
], publicController.fullImage);

router.get('/thumbnail/:hash?', [
], publicController.thumbnailImage);

module.exports = router;
