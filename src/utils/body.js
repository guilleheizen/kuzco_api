const { filesService } = require('../services');
const StringUtils = require('./string');

class BodyUtils {
  static limpiarTexto(texto) {
    return texto.replace(/{[^{}]*}/g, (match) => {
      const result = [];
      match.replace(/\[.*?]/g, (corcheteMatch) => {
        result.push(corcheteMatch);
      });
      return `{${result.join('')}}`;
    });
  }

  static async processBodyContent(body) {
    let newBody = this.limpiarTexto(body);
    const imageRegex = /\[image-(\d{1,2}):([^\]]+)\]/g;
    const pdfRegex = /\[link-(\d{1,2}):([^\]]+)\]/g;
    const documentRegex = /\[document:([^\]]+)\]/g;
    const groupRegex = /\{([^}]+)\}/g;

    newBody = await this.replaceMatches(newBody, imageRegex, async ([, colSize, slug]) => {
      const imageData = await filesService.findBySlug(slug);
      if (imageData == null) return '';
      return `<div class="col-12 col-lg-${colSize}"><img src="${StringUtils.hashToFullImg(imageData.path)}" alt="${imageData.name}" class="img-fluid mb-4 br"></div>`;
    });

    newBody = await this.replaceMatches(newBody, pdfRegex, async ([, colSize, slug]) => {
      const pdfData = await filesService.findBySlug(slug);
      if (pdfData == null) return '';
      return `
        <div class="col-12 col-lg-${colSize}">
          <a href="${StringUtils.hashToFile(pdfData.path)}" class="link-button" target="_BLANK">
            <div class="big-attachment d-flex align-items-center justify-content-center mb-3">
              ${
  pdfData.type === 'image'
    ? '<i class="mdi mdi-file-image-outline mdi-36px mr-1"></i>'
    : '<i class="mdi mdi-attachment mdi-36px mr-1" /></i>'
}
              ${pdfData.name}
            </div>
          
          </a>
        </div>`;
    });

    newBody = await this.replaceMatches(newBody, documentRegex, async ([, slug]) => {
      const documentData = await filesService.findBySlug(slug);
      if (documentData == null) return '';
      return `<div class="col-12"><embed class="mt-4" src="${StringUtils.hashToFile(documentData.path)}" width="100%" height="800" type="application/pdf"/></div>`;
    });
    let match;
    // eslint-disable-next-line no-cond-assign
    while ((match = groupRegex.exec(newBody)) !== null) {
      const fullMatch = match[0];
      const groupContent = match[1];
      // eslint-disable-next-line no-await-in-loop
      const replacement = await this.processGroup(groupContent);
      newBody = newBody.replace(fullMatch, `<div class="row d-flex flex-wrap mt-4 mb-4 align-items-center justify-content-center">${replacement}</div>`);
    }

    return newBody;
  }

  static async processGroup(groupContent) {
    const groupImageRegex = /\[image-(\d{1,2}):([^\]]+)\]/g;
    const groupPdfRegex = /\[link-(\d{1,2}):([^\]]+)\]/g;
    const groupDocumentRegex = /\[document:([^\]]+)\]/g;

    let groupReplacement = groupContent;

    groupReplacement = await this.replaceMatches(groupReplacement, groupImageRegex, async ([, colSize, slug]) => {
      const imageData = await filesService.findBySlug(slug);
      return `<div class="col-12 col-lg-${colSize}"><img src="${StringUtils.hashToFullImg(imageData.path)}" alt="${imageData.name}" class="img-fluid"></div>`;
    });

    groupReplacement = await this.replaceMatches(groupReplacement, groupPdfRegex, async ([, colSize, slug]) => {
      const pdfData = await filesService.findBySlug(slug);
      return `<div class="col-12 col-lg-${colSize}"><a href="${StringUtils.hashToFile(pdfData.path)}">${pdfData.name}</a></div>`;
    });

    groupReplacement = await this.replaceMatches(groupReplacement, groupDocumentRegex, async ([, slug]) => {
      const documentData = await filesService.findBySlug(slug);
      return `<div class="row no-gutters"><embed class="m-4" src="${StringUtils.hashToFile(documentData.path)}" width="100%" height="800" type="application/pdf"/></div>`;
    });

    return groupReplacement;
  }

  static async replaceMatches(text, regex, replacementFunction) {
    const matches = [...text.matchAll(regex)];
    // eslint-disable-next-line no-restricted-syntax
    for (const match of matches) {
      // eslint-disable-next-line no-await-in-loop
      const replacement = await replacementFunction(match);
      // eslint-disable-next-line no-param-reassign
      text = text.replace(match[0], replacement);
    }
    return text;
  }
}

module.exports = BodyUtils;
