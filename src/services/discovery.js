const db = require('../configs/database');

const Query = {

  getServices: `
    SELECT code, endpoint, description
    FROM service
    WHERE active = 1 AND affiliate_code = ? AND version = ? AND platform = ?
  `,

};

async function getServices({ affiliateCode, version, platform }) {
  return db.executeQuery(Query.getServices, [affiliateCode, version, platform]);
}

module.exports = {
  getServices,
};
