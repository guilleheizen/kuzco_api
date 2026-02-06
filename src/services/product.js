const db = require('../configs/database');
const { DateUtils, DatabaseQueryUtils } = require('../utils');

const Query = {
  search: `
    SELECT
        p.code,
        p.sku,
        p.name,
        p.description,
        p.image,
        p.price,
        p.compare_at_price AS compareAtPrice,
        p.currency,
        p.stock,
        p.active,
        

        b.code              AS brandCode,
        b.name              AS brandName,

        c.code              AS categoryCode,
        c.name              AS categoryName

    FROM product p
    INNER JOIN brand b
        ON b.code = p.brand_code
      AND b.affiliate_code = p.affiliate_code

    INNER JOIN category c
        ON c.code = p.category_code
      AND c.affiliate_code = p.affiliate_code

    WHERE p.affiliate_code = ?
      AND p.active = 1
      AND (p.valid_from IS NULL OR p.valid_from <= ?)
      AND (p.valid_to IS NULL OR p.valid_to >= ?)
      /CATEGORY/
      /BRAND/
      /SEARCH/
      /ORDER/
      LIMIT ? , ?
  `,

  findTotalRows: `
    SELECT COUNT(*) as count FROM product p
    WHERE p.affiliate_code = ? 
      AND p.active = 1
      AND (p.valid_from IS NULL OR p.valid_from <= ?)
      AND (p.valid_to IS NULL OR p.valid_to >= ?)
      /CATEGORY/
      /BRAND/
      /SEARCH/
  `,

  save: `
    INSERT INTO product
    (
      id,
      affiliate_code,
      sku,
      code,
      name,
      description,
      image,
      brand_code,
      category_code,
      status,
      price,
      compare_at_price,
      currency,
      stock,
      active,
      valid_from,
      valid_to,
      created,
      updated
    )
    values (NULL, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
  `,
  findByCode: `
    SELECT
      sku,
      code,
      name,
      description,
      image,
      brand_code as brandCode,
      category_code as categoryCode,
      status,
      price,
      compare_at_price as compareAtPrice,
      currency,
      stock,
      active,
      valid_from as validFrom,
      valid_to as validTo,
      created,
      updated
    FROM product
    WHERE affiliate_code = ? AND code = ?
  `,
  updateImage: `
    UPDATE product
    SET image = ?
    WHERE affiliate_code = ? AND code = ?
  `,
};

async function save({
  affiliateCode,
  sku,
  code,
  name,
  description,
  brandCode,
  categoryCode,
  status,
  price,
  compareAtPrice,
  currency,
  stock,
  validFrom,
  validTo,
}) {
  const created = DateUtils.now();
  const updated = DateUtils.now();
  await db.executeOne(
    Query.save,
    [
      affiliateCode,
      sku,
      code,
      name,
      description,
      brandCode,
      categoryCode,
      status,
      price,
      compareAtPrice,
      currency,
      stock,
      validFrom,
      validTo,
      created,
      updated,
    ],
  );
  const createdProduct = await getProductByCode({ affiliateCode, code });
  return createdProduct;
}

async function getProductByCode({ affiliateCode, code }) {
  return db.executeOne(Query.findByCode, [affiliateCode, code]);
}

async function updateImage({ affiliateCode, code, path }) {
  return db.executeOne(Query.updateImage, [path, affiliateCode, code]);
}

async function getList({
  affiliateCode,
  brandCode,
  categoryCode,
  search,
  order = 'DESC',
  pageSize = 10,
  pageNumber = 1,
}) {
  const now = DateUtils.now();

  const likeQuery = DatabaseQueryUtils.likeQuery(['p.code', 'p.sku', 'p.name', 'p.description'], search);
  const brandCodeFilter = brandCode ? `AND p.brand_code = '${brandCode}'` : '';
  const categoryCodeFilter = categoryCode ? `AND p.category_code = '${categoryCode}'` : '';

  let query = Query.search.replace('/SEARCH/', likeQuery.length > 0 ? `AND (${likeQuery})` : '');
  query = query.replace('/ORDER/', DatabaseQueryUtils.orderQuery('p.updated', order));
  query = query.replace('/CATEGORY/', categoryCodeFilter);
  query = query.replace('/BRAND/', brandCodeFilter);

  const { offset, page, size } = DatabaseQueryUtils.generateLimit(pageNumber, pageSize);
  let countQuery = Query.findTotalRows.replace('/SEARCH/', likeQuery.length > 0 ? `AND (${likeQuery})` : '');
  countQuery = countQuery.replace('/CATEGORY/', categoryCodeFilter);
  countQuery = countQuery.replace('/BRAND/', brandCodeFilter);

  const [products, rows] = await Promise.all([
    db.executeQuery(query, [affiliateCode, now, now, offset, size]),
    db.executeOne(countQuery, [affiliateCode, now, now]),
  ]);

  return {
    page,
    size,
    total: rows.count,
    data: products,
  };
}

module.exports = {
  save,
  getProductByCode,
  updateImage,
  getList,
};
