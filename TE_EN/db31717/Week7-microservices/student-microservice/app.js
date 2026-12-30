const catalog = require('../catalog');
const db = require('../database')('students', `
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL, email TEXT NOT NULL UNIQUE
    )`);

module.exports = catalog(db, 'student', ['name', 'email'], ({ name, email }) =>
    typeof name === 'string' && name.trim() &&
    typeof email === 'string' && /^[^@\s]+@[^@\s]+$/.test(email));
