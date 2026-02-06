const db = require('../configs/database');
const { DateUtils, CryptoUtils } = require('../utils');

const Query = {
  getAffiliate: `
    SELECT code, name, description, logo, active, valid_from as validFrom, valid_to as validTo, public_key as publicKey, created, updated
    FROM affiliate
    WHERE active = 1 AND code = ?
  `,

  getAffiliateByPublicKey: `
    SELECT code, name, description, logo, active, valid_from as validFrom, valid_to as validTo, public_key as publicKey, private_key_hash as privateKeyHash, created, updated
    FROM affiliate
    WHERE active = 1 AND public_key = ?
  `,

  saveAffiliate: `
    INSERT INTO affiliate (id, code, name, description, logo, active, public_key, private_key_hash, valid_from, valid_to, created, updated)
    VALUES (NULL, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)
  `,
};

async function getAffiliateByCode(affiliateCode) {
  const affiliate = await db.executeOne(Query.getAffiliate, [affiliateCode]);

  if (!affiliate) {
    return null;
  }

  return affiliate;
}

async function getAffiliateByPublicKey(publicKey) {
  const affiliate = await db.executeOne(Query.getAffiliateByPublicKey, [publicKey]);

  if (!affiliate) {
    return null;
  }

  return affiliate;
}

async function save({ code, name, description, logo, validFrom, validTo }) {
  const created = DateUtils.now();
  const updated = DateUtils.now();

  const generatedKeys = CryptoUtils.generateAffiliateKeys(code);

  await db.executeOne(Query.saveAffiliate, [code, name, description, logo, generatedKeys.publicKey, generatedKeys.privateKeyHash, validFrom, validTo, created, updated]);

  const createdAffiliate = await getAffiliateByCode(code);

  return {
    code: createdAffiliate.code,
    name: createdAffiliate.name,
    description: createdAffiliate.description,
    logo: createdAffiliate.logo,
    validFrom: createdAffiliate.validFrom,
    validTo: createdAffiliate.validTo,
    publicKey: createdAffiliate.publicKey,
    privateKey: generatedKeys.privateKey,
    created: createdAffiliate.created,
    updated: createdAffiliate.updated,
  };
}

module.exports = {
  save,
  getAffiliateByCode,
  getAffiliateByPublicKey,
};
