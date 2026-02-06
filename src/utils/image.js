const path = require('path');
const fs = require('fs');

class ImageUtils {
  static get(hash, type) {
    const defaultPath = path.join(__dirname, '..', '..', 'assets', 'default', 'images', `${type}.jpg`);
    if (!hash) {
      return defaultPath;
    }
    const imagePath = path.join(__dirname, '..', '..', 'server_files', 'images', hash, `${type}.jpg`);
    if (fs.existsSync(imagePath)) {
      return imagePath;
    }
    return defaultPath;
  }
}

module.exports = ImageUtils;
