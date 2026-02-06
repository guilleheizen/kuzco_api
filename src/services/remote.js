const db = require('../configs/database');

const Query = {
  getRemoteConfigByAffiliate: `
    SELECT code, value, description, created, updated
    FROM remote_config
    WHERE active = 1 AND affiliate_code = ? AND platform = ? AND version = ? 
  `,

};
async function getRemoteConfigByAffiliate(affiliateCode, platform, version) {
  return db.executeQuery(Query.getRemoteConfigByAffiliate, [affiliateCode, platform, version]);
}

module.exports = {
  getRemoteConfigByAffiliate,
};
