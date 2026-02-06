const { Router } = require('express');

const router = Router();
router.URL_BASE = '/hello';

router.get('/', [
], (request, response) => {
  response.status(200).json({
    message: 'Hello, World!',
  });
});

module.exports = router;
