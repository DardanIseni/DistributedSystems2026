const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
process.env.STUDENT_DB = ':memory:';
const app = require('./app');
const db = require('./config/database');

test('Week 4: create, list and retrieve a student', async t => {
    await db.sync();
    const server = app.listen(0, '127.0.0.1');
    t.after(async () => {
        server.close();
        await db.close();
    });
    await once(server, 'listening');
    const url = 'http://127.0.0.1:' + server.address().port + '/students';
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Dren Bajrami', email: 'db31717@example.org' })
    });
    assert.equal(response.status, 201);
    const student = await response.json();
    assert.deepEqual(await (await fetch(url)).json(), [student]);
    assert.deepEqual(await (await fetch(url + '/' + student.id)).json(), student);
    assert.equal((await fetch(url + '/999')).status, 404);
});
