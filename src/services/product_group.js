const db = require('../configs/database');
const { DateUtils } = require('../utils');

const Query = {
  save: `
    INSERT INTO product_group (id, affiliate_code, code, name, description, active, type, list_code, brand_code, category_code, search_query, valid_from, valid_to, created, updated)
    VALUES (null, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
  findByCode: `
    SELECT 
      code,
      name,
      description,
      type,
      list_code as listCode,
      brand_code as brandCode,
      category_code as categoryCode,
      search_query as searchQuery,
      valid_from as validFrom,
      valid_to as validTo,
      created,
      updated
    FROM product_group
    WHERE affiliate_code = ? AND code = ?
  `,

};

async function save({
  affiliateCode,
  code,
  name,
  description,
  type,
  listCode,
  brandCode,
  categoryCode,
  searchQuery,
  validFrom,
  validTo,
}) {
  const created = DateUtils.now();
  const updated = DateUtils.now();
  await db.executeOne(
    Query.save,
    [
      affiliateCode,
      code,
      name,
      description,
      type,
      listCode,
      brandCode,
      categoryCode,
      searchQuery,
      validFrom,
      validTo,
      created,
      updated,
    ],
  );
  const createdProductGroup = await getProductGroupByCode({ affiliateCode,
    code });
  return createdProductGroup;
}

async function getProductGroupByCode({ affiliateCode, code }) {
  return db.executeOne(Query.findByCode, [affiliateCode, code]);
}

module.exports = {
  save,
  getProductGroupByCode,
};
