const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.BD_HOST,
  user: process.env.BD_USER,
  password: process.env.BD_PASSWORD,
  database: process.env.BD_NAME,
  port: process.env.BD_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function startTransaction() {
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  return connection;
}

async function commit(connection) {
  if (connection) await connection.commit();
}

async function rollback(connection) {
  if (connection) await connection.rollback();
}

function release(connection) {
  if (connection) connection.release();
}

async function startConnection(transactionConnection) {
  try {
    const connectionData = {
      isTransaction: true,
      connection: transactionConnection,
    };

    if (transactionConnection == null) {
      connectionData.isTransaction = false;
      connectionData.connection = await pool.getConnection();
    }
    return connectionData;
  } catch (error) {
    throw new Error(`Problems connecting to the database. ${error}`);
  }
}

async function executeQuery(sql, values = [], transactionConnection = null) {
  const { connection, isTransaction } = await startConnection(transactionConnection);

  try {
    const [rows] = await connection.query(sql, values);
    return rows;
  } catch (error) {
    throw new Error(`Exception in executeQuery. ${error}`);
  } finally {
    if (!isTransaction) release(connection);
  }
}

async function executeOne(sql, values = [], transactionConnection = null) {
  const result = await executeQuery(sql, values, transactionConnection);
  return result[0];
}

async function updateOne(sql, values = [], transactionConnection = null) {
  return executeOne(sql, values, transactionConnection);
}

async function insertOne(sql, values = [], transactionConnection = null) {
  return executeOne(sql, values, transactionConnection);
}

module.exports = {
  pool,
  executeQuery,
  executeOne,
  insertOne,
  updateOne,
  startTransaction,
  commit,
  rollback,
  release,
};
