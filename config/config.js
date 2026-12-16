// Sequelize konfiguracija po okruženju. Na Renderu se koristi DATABASE_URL.
const local = (database) => ({
  username: process.env.DB_USER || 'ecommerce_app',
  password: process.env.DB_PASSWORD || 'dev_password',
  database,
  host: process.env.DB_HOST || 'localhost',
  dialect: 'postgres',
  logging: false,
});

module.exports = {
  development: local('caption_contest'),
  test: local('caption_contest_test'),
  production: {
    use_env_variable: 'DATABASE_URL',
    dialect: 'postgres',
    logging: false,
    dialectOptions: process.env.DB_SSL === 'false' ? {} : { ssl: { require: true, rejectUnauthorized: false } },
  },
};
