const catalog = require('../catalog');
const db = require('../database')('courses', `
    CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL, code TEXT NOT NULL UNIQUE, credits INTEGER NOT NULL
    )`);

module.exports = catalog(db, 'course', ['name', 'code', 'credits'], ({ name, code, credits }) =>
    typeof name === 'string' && name.trim() &&
    typeof code === 'string' && code.trim() &&
    Number.isSafeInteger(credits) && credits > 0);
