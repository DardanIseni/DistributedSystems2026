const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Enrollment = sequelize.define('Enrollment', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  studentId: { type: DataTypes.INTEGER, allowNull: false },
  courseId: { type: DataTypes.INTEGER, allowNull: false }
}, {
  // A student can enroll in the same course only once
  indexes: [{ unique: true, fields: ['studentId', 'courseId'] }]
});

module.exports = Enrollment;
