const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'rtxfxGS3206.',
    database: 'devflow_db',
    waitForConnections: true,
    connectionLimit: 10
});

module.exports = pool;