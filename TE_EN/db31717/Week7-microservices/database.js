const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

module.exports = function database(name, schema) {
    const directory = process.env.DATA_DIR || __dirname;
    const file = directory === ':memory:' ? ':memory:' : path.join(directory, name + '.sqlite');
    const db = new DatabaseSync(file);
    db.exec(schema);
    return db;
};
