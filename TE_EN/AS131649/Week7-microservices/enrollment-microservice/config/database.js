const { Sequelize } = require('sequelize');

// Each microservice owns its own database
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './enrollment.sqlite',
  logging: false
});

module.exports = sequelize;
