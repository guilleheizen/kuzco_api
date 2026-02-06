const db = require('../configs/database');

const Query = {

  findById: `
    SELECT id, first_name as firstName, last_name as lastName, email, role, active, password_hash as password, created, updated FROM user
    WHERE email = ? AND active = 1
    LIMIT 0, 1
  `,
};

async function findById(email) {
  return db.executeOne(Query.findById, [email]);
}

module.exports = {
  findById,
};
