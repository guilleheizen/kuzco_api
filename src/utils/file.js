const path = require('path');
const fs = require('fs');

class FileUtils {
  static get(hash) {
    const defaultPath = path.join(__dirname, '..', '..', 'assets', 'default', 'images', 'full.jpg');
    if (!hash) {
      return defaultPath;
    }
    const documentPath = path.join(__dirname, '..', '..', 'server_files', 'files', hash, 'compressed.pdf');
    if (fs.existsSync(documentPath)) {
      return documentPath;
    }
    return defaultPath;
  }
}

module.exports = FileUtils;
