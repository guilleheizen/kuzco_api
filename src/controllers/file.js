const log = require('../configs/logger').init(module);
const { ErrorUtils, UploadUtils } = require('../utils');
const { fileService, productService, brandService, bannerService } = require('../services');
const { ExceptionCode, HttpCode, ExceptionType } = require('../constants');
const { ApiException } = require('../models');

async function saveImage(request, response) {
  try {
    const { code: affiliateCode } = request.affiliate;
    const generatedCode = await UploadUtils.image({ affiliateCode, imagePath: request.file.path });
    const fileExist = await fileService.getFileByCode({ affiliateCode, code: generatedCode });

    let isMain = 0;

    if (fileExist) {
      const message = `File with slug [${generatedCode}] already.`;
      await deleteFileInServer({ path: generatedCode, type: 'image' });
      throw new ApiException({
        code: ExceptionCode.FILE_ALREADY_EXISTS,
        httpCode: HttpCode.CONFLICT,
        type: ExceptionType.APPLICATION,
        message,
      });
    }

    if (request.body.relatedTo === 'product') {
      const productExists = await productService.getProductByCode({ affiliateCode, code: request.body.relatedCode });
      if (!productExists) {
        const message = `Product [${request.body.relatedCode}] does not exist.`;
        await deleteFileInServer({ path: generatedCode, type: 'image' });
        throw new ApiException({
          code: ExceptionCode.PRODUCT_NOT_FOUND,
          httpCode: HttpCode.NOT_FOUND,
          type: ExceptionType.APPLICATION,
          message,
        });
      }
      if (productExists.image == null) {
        isMain = 1;
        await productService.updateImage({ affiliateCode, code: request.body.relatedCode, path: generatedCode });
      }
    }

    if (request.body.relatedTo === 'brand') {
      const brandExists = await brandService.getBrandByCode({ affiliateCode, code: request.body.relatedCode });
      if (!brandExists) {
        const message = `brand [${request.body.relatedCode}] does not exist.`;
        await deleteFileInServer({ path: generatedCode, type: 'image' });
        throw new ApiException({
          code: ExceptionCode.BRAND_NOT_FOUND,
          httpCode: HttpCode.NOT_FOUND,
          type: ExceptionType.APPLICATION,
          message,
        });
      }
      if (brandExists.image == null) {
        isMain = 1;
        await brandService.updateImage({ affiliateCode, code: request.body.relatedCode, path: generatedCode });
      }
    }

    if (request.body.relatedTo === 'banner') {
      const bannerExists = await bannerService.getBannerByCode({ affiliateCode, code: request.body.relatedCode });
      if (!bannerExists) {
        const message = `banner [${request.body.relatedCode}] does not exist.`;
        await deleteFileInServer({ path: generatedCode, type: 'image' });
        throw new ApiException({
          code: ExceptionCode.BANNER_NOT_FOUND,
          httpCode: HttpCode.NOT_FOUND,
          type: ExceptionType.APPLICATION,
          message,
        });
      }
      if (bannerExists.image == null) {
        isMain = 1;
        await bannerService.updateImage({ affiliateCode, code: request.body.relatedCode, path: generatedCode });
      }
    }

    const createdFile = await fileService.save({
      affiliateCode,
      code: generatedCode,
      description: request.body.description,
      type: 'image',
      path: generatedCode,
      relatedTo: request.body.relatedTo,
      relatedCode: request.body.relatedCode,
      isMain,
    });

    response.send(createdFile);
  } catch (error) {
    log.error('Problems saving file. %s', error);
    ErrorUtils.handle('Problems saving file', error, response);
  }
}

async function deleteFileInServer({ path, type }) {
  if (path != null) {
    if (type === 'file') {
      await UploadUtils.deleteFolder(path, 'files');
    }
    if (type === 'image') {
      await UploadUtils.deleteFolder(path, 'images');
    }
  }
}

// async function find(request, response) {
//   try {
//     const result = await fileService.find(request.query);
//     response.json(result);
//   } catch (error) {
//     log.error('Problems getting files. %s', error);
//     ErrorUtils.handle('Problems getting files', error, response);
//   }
// }

// async function fullDocument(request, response) {
//   const { hash } = request.params;
//   const imagePath = FileUtils.get(hash, 'full');
//   response.setHeader('Cache-Control', 'public, max-age=2592000'); // 86400 segundos = 1 día
//   response.sendFile(imagePath);
// }

// async function saveFile(request, response) {
//   try {
//     const { name, description } = request.body;
//     const date = Date.now();
//     const slug = `${StringUtils.slugify(name)}-${date}`;
//     const fileExist = await fileService.exist(slug);

//     if (fileExist) {
//       const message = `File with slug [${slug}] already.`;
//       throw new ApiException({
//         code: ExceptionCode.FILE_ALREADY_EXISTS,
//         httpCode: HttpCode.CONFLICT,
//         type: ExceptionType.APPLICATION,
//         message,
//       });
//     }
//     const filePath = request.file.path;
//     const hash = await UploadUtils.file(filePath);
//     await fileService.save({ name, description, type: 'file', slug, path: hash });
//     const result = await fileService.lastEntry();
//     response.send(result);
//   } catch (error) {
//     log.error('Problems saving file. %s', error);
//     ErrorUtils.handle('Problems saving file', error, response);
//   }
// }

// async function updateImage(request, response) {
//   try {
//     const { id } = request.params;
//     const fileExist = await fileService.findById(id);

//     if (fileExist == null) {
//       const message = `File with id [${id}] not found.`;
//       throw new ApiException({
//         code: ExceptionCode.FILE_NOT_FOUND,
//         httpCode: HttpCode.CONFLICT,
//         type: ExceptionType.APPLICATION,
//         message,
//       });
//     }

//     if (fileExist.type !== 'image') {
//       const message = `File with id [${id}] got type [${fileExist.type}]`;
//       throw new ApiException({
//         code: ExceptionCode.FILE_NOT_FOUND,
//         httpCode: HttpCode.CONFLICT,
//         type: ExceptionType.APPLICATION,
//         message,
//       });
//     }

//     if (fileExist.path != null) {
//       await UploadUtils.deleteFolder(fileExist.path, 'images');
//     }

//     const filePath = request.file.path;
//     const hash = await UploadUtils.image(filePath);

//     await fileService.updatePath({ id, path: hash });
//     const result = await fileService.findById(id);
//     response.send(result);
//   } catch (error) {
//     log.error('Problem to update file. %s', error);
//     ErrorUtils.handle('Problem to update file', error, response);
//   }
// }

// async function updateFile(request, response) {
//   try {
//     const { id } = request.params;
//     const fileExist = await fileService.findById(id);

//     if (fileExist == null) {
//       const message = `File with id [${id}] not found.`;
//       throw new ApiException({
//         code: ExceptionCode.FILE_NOT_FOUND,
//         httpCode: HttpCode.CONFLICT,
//         type: ExceptionType.APPLICATION,
//         message,
//       });
//     }

//     if (fileExist.type !== 'file') {
//       const message = `File with id [${id}] got type [${fileExist.type}]`;
//       throw new ApiException({
//         code: ExceptionCode.FILE_NOT_FOUND,
//         httpCode: HttpCode.CONFLICT,
//         type: ExceptionType.APPLICATION,
//         message,
//       });
//     }

//     if (fileExist.path != null) {
//       await UploadUtils.deleteFolder(fileExist.path, 'files');
//     }

//     const filePath = request.file.path;
//     const hash = await UploadUtils.file(filePath);

//     await fileService.updatePath({ id, path: hash });
//     const result = await fileService.findById(id);
//     response.send(result);
//   } catch (error) {
//     log.error('Problem to update file. %s', error);
//     ErrorUtils.handle('Problem to update file', error, response);
//   }
// }

// async function update(request, response) {
//   try {
//     const { id } = request.params;
//     const { name, description } = request.body;
//     const date = Date.now();
//     const slug = `${StringUtils.slugify(name)}-${date}`;

//     const fileExist = await fileService.findById(id);

//     if (fileExist == null) {
//       const message = `File with id [${id}] not found.`;
//       throw new ApiException({
//         code: ExceptionCode.FILE_NOT_FOUND,
//         httpCode: HttpCode.CONFLICT,
//         type: ExceptionType.APPLICATION,
//         message,
//       });
//     }

//     const fileAlreadyExist = await fileService.exist(slug);
//     if (fileAlreadyExist && fileExist.slug !== slug) {
//       const message = `File with slug [${slug}] already exist.`;
//       throw new ApiException({
//         code: ExceptionCode.FILE_ALREADY_EXISTS,
//         httpCode: HttpCode.CONFLICT,
//         type: ExceptionType.APPLICATION,
//         message,
//       });
//     }

//     await fileService.update({ id, name, description, type: fileExist.type, slug: fileExist.slug });
//     const result = await fileService.findById(id);
//     response.send(result);
//   } catch (error) {
//     log.error('Problem to update file. %s', error);
//     ErrorUtils.handle('Problem to update file', error, response);
//   }
// }

// async function remove(request, response) {
//   try {
//     const { id } = request.params;

//     const fileExist = await fileService.findById(id);

//     if (fileExist == null) {
//       const message = `File with id [${id}] not found.`;
//       throw new ApiException({
//         code: ExceptionCode.FILE_NOT_FOUND,
//         httpCode: HttpCode.CONFLICT,
//         type: ExceptionType.APPLICATION,
//         message,
//       });
//     }
//     if (fileExist.path != null) {
//       if (fileExist.type === 'file') {
//         await UploadUtils.deleteFolder(fileExist.path, 'files');
//       }
//       if (fileExist.type === 'image') {
//         await UploadUtils.deleteFolder(fileExist.path, 'images');
//       }
//     }

//     const result = await fileService.remove(id);
//     response.send(result);
//   } catch (error) {
//     log.error('Problems to delete file. %s', error);
//     ErrorUtils.handle('Problems to delete file', error, response);
//   }
// }

module.exports = {
  saveImage,
  deleteFileInServer,
  // find,
  // fullDocument,
  // updateImage,
  // updateFile,
  // saveFile,
  // update,
  // remove,
};
