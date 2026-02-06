const db = require('../configs/database');
const {
  // DatabaseQueryUtils,
  DateUtils,
} = require('../utils');

const Query = {

  save: `
    INSERT INTO file (id, affiliate_code, code, description, type, path, related_to, related_code, is_main, active, created, updated) 
    VALUES (NULL, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `,

  getFileByCode: `
    SELECT * FROM file WHERE affiliate_code = ? AND code = ?
  `,

  // find: `
  //   SELECT file_id as id, name, description, type, slug, path, created, updated FROM files
  //   WHERE 1 = 1 /SEARCH/
  //   /ORDER/
  //   LIMIT ? , ?
  // `,

  // findTotalRows: `
  //   SELECT COUNT(*) as count FROM files
  //   WHERE 1 = 1 /SEARCH/
  // `,

  // findById: `
  //   SELECT file_id as id, name, description, type, slug, path, created, updated FROM files WHERE file_id = ?
  // `,

  // findBySlug: `
  //   SELECT file_id as id, name, description, type, slug, path, created, updated FROM files WHERE slug = ?
  // `,

  // fileExist: 'SELECT COUNT(*) as count FROM files WHERE slug = ?',

  // lastEntry: `
  //   SELECT file_id as id, name, description, type, slug, path, created, updated
  //   FROM files ORDER BY file_id DESC LIMIT 0, 1
  // `,

  // update: `
  //   UPDATE files SET
  //   name = ?, description = ?, type = ?, slug = ?, updated = ?
  //   WHERE file_id = ?
  // `,

  // updatePath: `
  //   UPDATE files SET
  //   path = ?, updated = ?
  //   WHERE file_id = ?
  // `,

  // remove: `
  //   DELETE FROM files
  //   WHERE file_id = ?;
  // `,

};

async function getFileByCode({ affiliateCode, code }) {
  return db.executeOne(Query.getFileByCode, [affiliateCode, code]);
}

async function save({ affiliateCode, code, description, type, path, relatedTo, relatedCode, isMain }) {
  const created = DateUtils.now();
  await db.executeOne(Query.save, [
    affiliateCode,
    code,
    description,
    type,
    path,
    relatedTo,
    relatedCode,
    isMain,
    created,
    created,
  ]);
  const createdFile = await getFileByCode({ affiliateCode, code });
  return createdFile;
}

// async function find({ search, order = 'DESC', pageSize = 10, pageNumber = 1 }) {
//   const likeQuery = DatabaseQueryUtils.likeQuery(['name', 'description', 'slug'], search);
//   const query = Query.find.replace('/SEARCH/', likeQuery.length > 0 ? `AND (${likeQuery})` : '').replace('/ORDER/', DatabaseQueryUtils.orderQuery('updated', order));
//   const { offset, page, size } = DatabaseQueryUtils.generateLimit(pageNumber, pageSize);
//   const countQuery = Query.findTotalRows.replace('/SEARCH/', likeQuery.length > 0 ? `AND (${likeQuery})` : '');
//   const [files, rows] = await Promise.all([
//     db.executeQuery(query, [offset, size]),
//     db.executeOne(countQuery, []),
//   ]);

//   return {
//     page,
//     size,
//     total: rows.count,
//     data: files,
//   };
// }

// async function findById(id) {
//   return db.executeOne(Query.findById, [id]);
// }

// async function findBySlug(slug) {
//   return db.executeOne(Query.findBySlug, [slug]);
// }

// async function exist(slug) {
//   const { count } = await db.executeOne(Query.fileExist, [slug]);
//   return count > 0;
// }

// async function lastEntry() {
//   return db.executeOne(Query.lastEntry, []);
// }

// async function update({ id, name, description, type, slug }) {
//   const updated = DateUtils.now();
//   return db.updateOne(Query.update, [name, description, type, slug, updated, id]);
// }

// async function updatePath({ id, path }) {
//   const updated = DateUtils.now();
//   return db.updateOne(Query.updatePath, [path, updated, id]);
// }

// async function remove(id) {
//   return db.updateOne(Query.remove, [id]);
// }

module.exports = {
  save,
  getFileByCode,
  // find,
  // exist,
  // findBySlug,
  // lastEntry,
  // update,
  // updatePath,
  // remove,
  // findById,
};
