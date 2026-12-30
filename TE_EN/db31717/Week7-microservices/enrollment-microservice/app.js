const express = require('express');
const db = require('../database')('enrollments', `
    CREATE TABLE IF NOT EXISTS enrollments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        studentId INTEGER NOT NULL, courseId INTEGER NOT NULL,
        UNIQUE(studentId, courseId)
    )`);
const app = express();
app.use(express.json());

app.post('/enroll', async (req, res) => {
    const { studentId, courseId } = req.body || {};
    if (![studentId, courseId].every(id => Number.isSafeInteger(id) && id > 0)) {
        return res.status(400).json({ message: 'Expected positive integer IDs' });
    }
    try {
        const options = { signal: AbortSignal.timeout(3000) };
        const responses = await Promise.all([
            fetch(process.env.STUDENT_URL + '/student/' + studentId, options),
            fetch(process.env.COURSE_URL + '/course/' + courseId, options)
        ]);
        await Promise.all(responses.map(response => response.body?.cancel()));
        if (responses.some(r => r.status === 404)) {
            return res.status(404).json({ message: 'Student or course not found' });
        }
        if (responses.some(r => !r.ok)) throw new Error('Lookup failed');
    } catch {
        return res.status(503).json({ message: 'Student or course service unavailable' });
    }
    const row = db.prepare(`INSERT INTO enrollments (studentId, courseId)
        VALUES (?, ?) ON CONFLICT DO NOTHING RETURNING *`).get(studentId, courseId);
    if (!row) return res.status(409).json({ message: 'Already enrolled' });
    res.status(201).json(row);
});

app.get('/enrollments', (req, res) => res.json(db.prepare('SELECT * FROM enrollments').all()));
for (const resource of ['student', 'course']) {
    const lookup = db.prepare('SELECT * FROM enrollments WHERE ' + resource + 'Id = ?');
    app.get('/enrollments/' + resource + '/:id', (req, res) => res.json(lookup.all(req.params.id)));
}
app.delete('/enrollment/:id', (req, res) => {
    const result = db.prepare('DELETE FROM enrollments WHERE id = ?').run(req.params.id);
    res.sendStatus(result.changes ? 204 : 404);
});
module.exports = app;
