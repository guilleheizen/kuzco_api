const crypto = require('crypto');

class StringUtils {
  static slugify(text) {
    let slug = text.toLowerCase();
    slug = slug.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    slug = slug.replace(/\s+/g, '-');
    slug = slug.replace(/[^a-z0-9-]/g, '');
    return slug;
  }

  static uniqueKey() {
    return crypto.randomBytes(28).toString('hex');
  }

  static hashToThumbImg(value) {
    return `${process.env.API_URL}/public/thumbnail/${value}`;
  }

  static hashToFullImg(value) {
    return `${process.env.API_URL}/public/image/${value}`;
  }

  static hashToFile(value) {
    return `${process.env.API_URL}/public/file/${value}`;
  }
}
module.exports = StringUtils;
