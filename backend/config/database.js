const sql = require('mssql');
require('dotenv').config();

const config = {
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT),
  options: {
    encrypt: true,
    trustServerCertificate: true
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

class Database {
  constructor() {
    this.pool = null;
    this.connectionPromise = this.connect();
  }

  async connect() {
    try {
      this.pool = await sql.connect(config);
      console.log('✅ Connected to SQL Server');
      return this.pool;
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      console.error('Full error:', error);
      process.exit(1);
    }
  }

  async waitForConnection() {
    if (!this.pool) {
      await this.connectionPromise;
    }
    return this.pool;
  }

  async query(sqlQuery, params = []) {
    try {
      // Wait for connection if not ready
      await this.waitForConnection();
      
      const request = this.pool.request();
      
      params.forEach((param, index) => {
        request.input(`param${index}`, param.type, param.value);
      });
      
      const result = await request.query(sqlQuery);
      return result.recordset;
    } catch (error) {
      console.error('Query error:', error.message);
      console.error('Query:', sqlQuery);
      throw error;
    }
  }

  async execute(procedureName, params = []) {
    try {
      await this.waitForConnection();
      
      const request = this.pool.request();
      
      params.forEach((param, index) => {
        request.input(`param${index}`, param.type, param.value);
      });
      
      const result = await request.execute(procedureName);
      return result.recordset;
    } catch (error) {
      console.error('Procedure execution error:', error.message);
      throw error;
    }
  }
}

module.exports = new Database();