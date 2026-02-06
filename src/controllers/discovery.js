const log = require('../configs/logger').init(module);
const { ErrorUtils } = require('../utils');
const { discoveryService } = require('../services');

async function getServices(request, response) {
  try {
    const { affiliate, version, platform } = request;
    const affiliateCode = affiliate.code;
    const result = await discoveryService.getServices({ affiliateCode, version, platform });
    response.json(result);
  } catch (error) {
    log.error('Problems getting services. %s', error);
    ErrorUtils.handle('Problems getting services', error, response);
  }
}

module.exports = {
  getServices,
};
