require('dotenv').config();

module.exports = {
  client: 'pg',
  connection: process.env.DATABASE_URL || 'postgres://qa:qa@localhost:5432/qa_crm',
  migrations: {
    directory: './src/db/migrations',
  },
  seeds: {
    directory: './src/db/seeds',
  },
  pool: {
    min: 1,
    max: 10,
  },
};
