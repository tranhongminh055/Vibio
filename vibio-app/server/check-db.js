require('dotenv').config();
const mysql = require('mysql2/promise');

async function check() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT) || 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: { rejectUnauthorized: false }
  });

  console.log('Connected to:', process.env.DB_HOST);
  console.log('Database:', process.env.DB_NAME);
  
  const [rows] = await conn.query('SELECT * FROM devices');
  console.log('\n=== DEVICES TABLE ===');
  console.log('Total rows:', rows.length);
  console.log(JSON.stringify(rows, null, 2));
  
  await conn.end();
}

check().catch(console.error);
