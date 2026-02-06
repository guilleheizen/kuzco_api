const { ImageUtils } = require('../utils');

async function fullImage(request, response) {
  const { hash } = request.params;
  const imagePath = ImageUtils.get(hash, 'full');
  response.setHeader('Cache-Control', 'public, max-age=2592000'); // 86400 segundos = 1 día
  response.sendFile(imagePath);
}

async function thumbnailImage(request, response) {
  const { hash } = request.params;
  const imagePath = ImageUtils.get(hash, 'thumbnail');
  response.setHeader('Cache-Control', 'public, max-age=2592000'); // 86400 segundos = 1 día
  response.sendFile(imagePath);
}

module.exports = {
  thumbnailImage,
  fullImage,
};
