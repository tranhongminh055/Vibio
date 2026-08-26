const mysql = require('mysql2/promise');
const sql = require('mssql');

require('dotenv').config();

// ==========================================
// MySQL Connection
// ==========================================
const mysqlConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Hieuthi22032005',
  database: process.env.DB_NAME || 'VIBIO',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined
};

async function connectMySQL() {
  try {
    const connection = await mysql.createConnection(mysqlConfig);
    console.log('✅ Connected to MySQL Database successfully!');
    return connection;
  } catch (err) {
    console.error('❌ Failed to connect to MySQL:', err.message);
    // Re-throw so callers (server startup) can handle the failure explicitly
    throw err;
  }
}

// ==========================================
// SQL Server Connection
// ==========================================
const sqlServerConfig = {
  server: 'localhost',
  port: 1433,
  database: 'VIBIO',
  user: 'sa',
  password: '123456',
  options: {
    trustServerCertificate: true,
    encrypt: false
  }
};

async function connectSQLServer() {
  try {
    const pool = new sql.ConnectionPool(sqlServerConfig);
    await pool.connect();
    console.log('✅ Connected to SQL Server (VIBIO) successfully!');
    return pool;
  } catch (err) {
    console.error('❌ Failed to connect to SQL Server:', err.message);
    // Re-throw so callers (server startup) can handle the failure explicitly
    throw err;
  }
}

module.exports = {
  connectMySQL,
  connectSQLServer
};
