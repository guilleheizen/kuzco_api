const db = require('../configs/database');
const { DateUtils, DatabaseQueryUtils } = require('../utils');
const log = require('../configs/logger').init(module);

const Query = {
  save: `
    INSERT INTO brand (id, affiliate_code, code, name, description, image, active, created, updated)
    VALUES (NULL, ?, ?, ?, ?, NULL, 1, ?, ?)
  `,
  findByCode: `
    SELECT code, name, description, image, created, updated
    FROM brand
    WHERE affiliate_code = ? AND code = ?
  `,
  updateImage: `
    UPDATE brand
    SET image = ?
    WHERE affiliate_code = ? AND code = ?
  `,
  search: `
    SELECT
      code,
      name,
      description,
      image,
      created,
      updated
    FROM brand
    WHERE affiliate_code = ? AND active = 1
    /SEARCH/
    /ORDER/
    LIMIT ?, ?
  `,
  findTotalRows: `
    SELECT COUNT(*) AS count
    FROM brand 
    WHERE affiliate_code = ? AND active = 1
    /SEARCH/
  `,
};

async function save({ affiliateCode, code, name, description }) {
  const created = DateUtils.now();
  const updated = DateUtils.now();
  await db.executeOne(
    Query.save,
    [
      affiliateCode,
      code,
      name,
      description,
      created,
      updated,
    ],
  );
  const createdBrand = await getBrandByCode({ affiliateCode, code });
  return createdBrand;
}

async function getBrandByCode({ affiliateCode, code }) {
  return db.executeOne(Query.findByCode, [affiliateCode, code]);
}

async function updateImage({ affiliateCode, code, path }) {
  return db.executeOne(Query.updateImage, [path, affiliateCode, code]);
}

async function getList({
  affiliateCode,
  search,
  order = 'DESC',
  pageSize = 10,
  pageNumber = 1,
}) {
  const likeQuery = DatabaseQueryUtils.likeQuery(['code', 'name', 'description'], search);
  let query = Query.search.replace('/SEARCH/', likeQuery.length > 0 ? `AND (${likeQuery})` : '');
  query = query.replace('/ORDER/', DatabaseQueryUtils.orderQuery('updated', order));
  const { offset, page, size } = DatabaseQueryUtils.generateLimit(pageNumber, pageSize);
  const countQuery = Query.findTotalRows.replace('/SEARCH/', likeQuery.length > 0 ? `AND (${likeQuery})` : '');

  log.warn('Generated brand list query: %s', query);
  log.warn('Generated brand count query: %s', countQuery);

  const [brands, rows] = await Promise.all([
    db.executeQuery(query, [affiliateCode, offset, size]),
    db.executeOne(countQuery, [affiliateCode]),
  ]);

  return {
    page,
    size,
    total: rows.count,
    data: brands,
  };
}

module.exports = {
  save,
  getBrandByCode,
  updateImage,
  getList,
};
