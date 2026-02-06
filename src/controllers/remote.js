const log = require('../configs/logger').init(module);
const { ErrorUtils } = require('../utils');
const { remoteService } = require('../services');

async function find(request, response) {
  try {
    const { affiliate, version, platform } = request;
    const affiliateCode = affiliate.code;
    const result = await remoteService.getRemoteConfigByAffiliate(affiliateCode, platform, version);
    response.json(result);
  } catch (error) {
    log.error('Problems getting remotes. %s', error);
    ErrorUtils.handle('Problems getting remotes', error, response);
  }
}

module.exports = {
  find,
};
