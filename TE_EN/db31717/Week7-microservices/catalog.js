const express = require('express');

// Students and courses use the same CRUD routes.
module.exports = function catalog(db, resource, fields, validate) {
    const app = express();
    app.use(express.json());
    const table = resource + 's';
    const item = '/' + resource + '/:id';
    const find = db.prepare('SELECT * FROM ' + table + ' WHERE id = ?');
    const insert = db.prepare(`INSERT INTO ${table} (${fields.join()})
        VALUES (${fields.map(() => '?').join()}) RETURNING *`);
    const update = db.prepare(`UPDATE ${table} SET ${fields.map(f => f + ' = ?').join()}
        WHERE id = ? RETURNING *`);

    app.get('/' + table, (req, res) => res.json(db.prepare('SELECT * FROM ' + table).all()));
    app.use(item, (req, res, next) => {
        const row = find.get(req.params.id);
        if (!row) return res.status(404).json({ message: resource + ' not found' });
        res.locals.row = row;
        next();
    });
    app.get(item, (req, res) => res.json(res.locals.row));
    app.delete(item, (req, res) => {
        db.prepare('DELETE FROM ' + table + ' WHERE id = ?').run(res.locals.row.id);
        res.sendStatus(204);
    });

    function save(req, res) {
        const data = req.body || {};
        if (!validate(data)) return res.status(400).json({ message: 'Invalid ' + resource });
        const values = fields.map(key => typeof data[key] === 'string' ? data[key].trim() : data[key]);
        try {
            if (res.locals.row) return res.json(update.get(...values, res.locals.row.id));
            res.status(201).json(insert.get(...values));
        } catch (error) {
            if (error.errcode !== 2067) throw error; // SQLITE_CONSTRAINT_UNIQUE
            res.status(409).json({ message: 'Duplicate ' + resource });
        }
    }
    app.post('/' + resource, save);
    app.put(item, save);
    return app;
};
