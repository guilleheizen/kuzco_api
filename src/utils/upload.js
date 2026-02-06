const fs = require('fs');
const sharp = require('sharp');
const path = require('path');
// const { exec } = require('child_process');
const multer = require('multer');
const StringUtils = require('./string');
const log = require('../configs/logger');

class UploadUtils {
  static configFile = () => multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => {
        const directoryPath = path.join(__dirname, '..', '..', 'server_files', 'tmp');
        if (!fs.existsSync(directoryPath)) {
          fs.mkdirSync(directoryPath, { recursive: true });
        }
        cb(null, directoryPath);
      },
      filename: (req, file, cb) => {
        const hash = StringUtils.uniqueKey();
        cb(null, `${hash}.pdf`);
      },
    }),
    limits: {
      fileSize: 104857600, // 100MB
    },
    fileFilter: (req, file, cb) => {
      if (file.mimetype !== 'application/pdf') {
        cb(new Error('INVALID_TYPE'), false);
      } else {
        cb(null, true);
      }
    },
  });

  static configImage = () => multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => {
        const directoryPath = path.join(__dirname, '..', '..', 'server_files', 'tmp');
        if (!fs.existsSync(directoryPath)) {
          fs.mkdirSync(directoryPath, { recursive: true });
        }
        cb(null, directoryPath);
      },
      filename: (req, file, cb) => {
        const hash = StringUtils.uniqueKey();
        cb(null, `${hash}.jpg`);
      },
    }),
    limits: {
      fileSize: 5242880, // 5MB
    },
    fileFilter: (req, file, cb) => {
      const mimeTypes = ['image/png', 'image/jpeg', 'image/gif'];
      if (!mimeTypes.includes(file.mimetype)) {
        cb(new Error('INVALID_TYPE'), false);
      } else {
        cb(null, true);
      }
    },
  });

  static async image({ affiliateCode, imagePath }) {
    const hash = `${affiliateCode}-I-${StringUtils.uniqueKey()}`.toUpperCase();

    const directoryPath = path.join(__dirname, '..', '..', 'server_files', 'images', hash);

    if (!fs.existsSync(directoryPath)) {
      fs.mkdirSync(directoryPath, { recursive: true });
    }

    const imagePathFull = path.join(directoryPath, 'full.jpg');
    const imagePathCropped = path.join(directoryPath, 'thumbnail.jpg');

    await sharp(imagePath)
      .resize(1500)
      .flatten({ background: { r: 255, g: 255, b: 255 } })
      .jpeg({ quality: 80 })
      .toFile(imagePathFull);

    await sharp(imagePath)
      .resize(300, 300)
      .flatten({ background: { r: 255, g: 255, b: 255 } })
      .jpeg({ quality: 100 })
      .toFile(imagePathCropped);

    this.deleteTmpFile(imagePath);
    return hash;
  }

  // static async file(filePath) {
  //   try {
  //     const hash = StringUtils.uniqueKey();

  //     const directoryPath = path.join(__dirname, '..', '..', 'server_files', 'files', hash);

  //     if (!fs.existsSync(directoryPath)) {
  //       fs.mkdirSync(directoryPath, { recursive: true });
  //     }

  //     const compressedPath = path.join(directoryPath, 'compressed.pdf');
  //     await exec(`gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/screen -dNOPAUSE -dQUIET -dBATCH -sOutputFile=${compressedPath} ${filePath}`, (error, stdout, stderr) => {
  //       if (error) {
  //         log.error(error);
  //         throw new Error('Problems uploading file');
  //       }
  //       if (stderr) {
  //         log.error(stderr);
  //         throw new Error('Problems uploading file');
  //       }
  //       this.deleteTmpFile(filePath);
  //     });
  //     return hash;
  //   } catch (error) {
  //     throw new Error('Problems uploading file');
  //   }
  // }

  static async file(filePath) {
    try {
      const hash = StringUtils.uniqueKey();

      const directoryPath = path.join(__dirname, '..', '..', 'server_files', 'files', hash);

      if (!fs.existsSync(directoryPath)) {
        fs.mkdirSync(directoryPath, { recursive: true });
      }

      const compressedPath = path.join(directoryPath, 'compressed.pdf');

      fs.copyFile(filePath, compressedPath, (err) => {
        if (err) log.error(err);
      });

      return hash;
    } catch (error) {
      throw new Error('Problems uploading file');
    }
  }

  static async deleteFolder(hash, folder) {
    if (hash.length > 4) {
      const directoryPath = path.join(__dirname, '..', '..', 'server_files', folder, hash);
      if (fs.existsSync(directoryPath)) {
        fs.rmSync(directoryPath, { recursive: true });
      }
    }
  }

  static async deleteTmpFile(filePath) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}

module.exports = UploadUtils;
