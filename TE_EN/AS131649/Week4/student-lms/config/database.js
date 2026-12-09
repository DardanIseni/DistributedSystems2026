const { Sequelize } = require('sequelize');

// SQLite database stored next to app.js
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './students.sqlite',
  logging: false
});

module.exports = sequelize;
