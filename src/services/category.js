const db = require('../configs/database');
const { DateUtils, DatabaseQueryUtils } = require('../utils');

const Query = {
  save: `
    INSERT INTO category (id, affiliate_code, code, name, description, parent_code, active, created, updated)
    VALUES (NULL, ?, ?, ?, ?, ?, 1, ?, ?)
  `,
  findByCode: `
    SELECT 
      code,
      name,
      description,
      parent_code as parentCode,
      created,
      updated
    FROM category
    WHERE affiliate_code = ? AND code = ?
  `,
  search: `
    SELECT
      code,
      name,
      description,
      parent_code as parentCode,
      created,
      updated
    FROM category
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

async function save({ affiliateCode, code, name, description, parentCode }) {
  const created = DateUtils.now();
  const updated = DateUtils.now();

  await db.executeOne(
    Query.save,
    [
      affiliateCode,
      code,
      name,
      description,
      parentCode,
      created,
      updated,
    ],
  );

  const createdCategory = await getCategoryByCode({ affiliateCode, code });
  return createdCategory;
}

async function getCategoryByCode({ affiliateCode, code }) {
  return db.executeOne(Query.findByCode, [affiliateCode, code]);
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
  getCategoryByCode,
  getList,
};
