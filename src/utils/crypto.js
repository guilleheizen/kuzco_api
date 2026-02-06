const CryptoJS = require('crypto-js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class CryptoUtils {
  static randomHex(bytes) {
    return CryptoJS.lib.WordArray.random(bytes).toString(CryptoJS.enc.Hex);
  }

  static generateAffiliateKeys(affiliateCode) {
    const publicKey = `pk_aff_${affiliateCode}_${this.randomHex(12)}`;
    const privateKey = `sk_aff_${affiliateCode}_${this.randomHex(32)}`;

    const privateKeyHash = CryptoJS.SHA256(privateKey).toString(CryptoJS.enc.Hex);

    return { publicKey, privateKey, privateKeyHash };
  }

  static verifyPrivateKey(privateKey, storedHash) {
    if (!privateKey || !storedHash) return false;

    const computedHash = CryptoJS.SHA256(privateKey).toString(CryptoJS.enc.Hex);

    if (computedHash.length !== storedHash.length) return false;

    let mismatch = false;

    for (let i = 0; i < computedHash.length; i += 1) {
      if (computedHash[i] !== storedHash[i]) {
        mismatch = true;
      }
    }
    return !mismatch;
  }

  static encrypt(unencrypted) {
    const cifrado = CryptoJS.AES.encrypt(unencrypted, process.env.HASH);
    return cifrado.toString();
  }

  static decrypt(encrypted) {
    const bytes = CryptoJS.AES.decrypt(encrypted, process.env.HASH);
    const unencrypted = bytes.toString(CryptoJS.enc.Utf8);
    return unencrypted;
  }

  static async encryptHash(decrypted) {
    const hash = `${decrypted}-${process.env.BCRYPT_HASH}`;
    const hashedPassword = await bcrypt.hash(hash, 10);
    return hashedPassword;
  }

  static async passwordToCompare(encrypted) {
    const decrypted = this.decrypt(encrypted);
    const hash = `${decrypted}-${process.env.BCRYPT_HASH}`;
    return hash;
  }

  static generateJWT(user) {
    const token = jwt.sign(user, process.env.JWT_HASH, { expiresIn: '1d' });
    return token;
  }

  static async validateJWT(token) {
    return jwt.verify(token, process.env.JWT_HASH, (err, decoded) => {
      if (err) return null;
      return decoded;
    });
  }
}

module.exports = CryptoUtils;
