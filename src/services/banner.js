const db = require('../configs/database');
const { DateUtils, DatabaseQueryUtils } = require('../utils');

const Query = {
  save: `
    INSERT INTO banner (id, affiliate_code, code, name, description, image, type, placement, product_group_code, position, active, valid_from, valid_to, created, updated)
    VALUES (NULL, ?, ?, ?, ?, NULL, ?, ?, ?, ?, 1, ?, ?, ?, ?)
  `,
  findByCode: `
    SELECT *
    FROM banner
    WHERE affiliate_code = ? AND code = ?
  `,

  updateImage: `
    UPDATE banner
    SET image = ?
    WHERE affiliate_code = ? AND code = ?
  `,

  search: `
    SELECT
      code, name, description, image, type, placement, product_group_code as productGroupCode, position, valid_from as validFrom, valid_to as validTo, created, updated
    FROM banner
    WHERE affiliate_code = ? 
      AND active = 1
      AND (valid_from IS NULL OR valid_from <= ?)
      AND (valid_to IS NULL OR valid_to >= ?)
    /TYPE/
    /SEARCH/
    /ORDER/
    LIMIT ?, ?
  `,
  findTotalRows: `
    SELECT COUNT(*) AS count
    FROM banner 
    WHERE affiliate_code = ? 
      AND active = 1
      AND (valid_from IS NULL OR valid_from <= ?)
      AND (valid_to IS NULL OR valid_to >= ?)
      /TYPE/
    /SEARCH/
  `,
};

async function save({
  affiliateCode,
  code,
  name,
  description,
  type,
  placement,
  productGroupCode,
  position,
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
      placement,
      productGroupCode,
      position,
      validFrom,
      validTo,
      created,
      updated,
    ],
  );
  const createdBrand = await getBannerByCode({ affiliateCode,
    code });
  return createdBrand;
}

async function getBannerByCode({ affiliateCode, code }) {
  return db.executeOne(Query.findByCode, [affiliateCode, code]);
}

async function updateImage({ affiliateCode, code, path }) {
  return db.executeOne(Query.updateImage, [path, affiliateCode, code]);
}

async function getList({
  affiliateCode,
  type,
  search,
  order = 'DESC',
  pageSize = 10,
  pageNumber = 1,
}) {
  const typeFilter = type ? `AND type = '${type}'` : '';

  const likeQuery = DatabaseQueryUtils.likeQuery(['code', 'name', 'description'], search);
  let query = Query.search.replace('/SEARCH/', likeQuery.length > 0 ? `AND (${likeQuery})` : '');
  query = query.replace('/ORDER/', DatabaseQueryUtils.orderQuery('updated', order));
  query = query.replace('/TYPE/', typeFilter);
  const { offset, page, size } = DatabaseQueryUtils.generateLimit(pageNumber, pageSize);
  let countQuery = Query.findTotalRows.replace('/SEARCH/', likeQuery.length > 0 ? `AND (${likeQuery})` : '');
  countQuery = countQuery.replace('/TYPE/', typeFilter);

  const now = DateUtils.now();
  const [brands, rows] = await Promise.all([
    db.executeQuery(query, [affiliateCode, now, now, offset, size]),
    db.executeOne(countQuery, [affiliateCode, now, now]),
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
  getBannerByCode,
  updateImage,
  getList,
};
