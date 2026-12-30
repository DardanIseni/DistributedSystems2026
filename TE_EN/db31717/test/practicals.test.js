const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const start = require('../start');
const createServer = require('../week3/httpServer');
const getStudent = require('../week3/httpClient');

test('Week 1: Express returns a JSON greeting', async t => {
    const server = require('../week1/app').listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
    assert.deepEqual(await request(200, 'http://127.0.0.1:' + server.address().port), { msg: 'Hello World' });
});

test('Week 3: client reads the student record over HTTP', async t => {
    const server = createServer().listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
    assert.deepEqual(await getStudent(server.address().port), { id: 'db31717', name: 'Dren Bajrami' });
});

async function request(status, url, method = 'GET', body, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(url, { method, headers, body: JSON.stringify(body) });
    const text = await response.text();
    assert.equal(response.status, status, method + ' ' + url + ' returned ' + response.status);
    if (process.env.EVIDENCE) console.log(method, new URL(url).pathname, response.status);
    if (text && response.headers.get('content-type')?.includes('application/json')) return JSON.parse(text);
}

const student = { name: 'Dren Bajrami', email: 'db31717@example.org' };
const course = { name: 'Distributed Systems', code: 'DS', credits: 6 };

test('Week 7: CRUD, enrollment validation and unavailable dependencies', async t => {
    const system = await start(false, true);
    t.after(system.close);
    const urls = system.urls;
    for (const [name, data] of Object.entries({ student, course })) {
        const base = urls[name] + '/' + name;
        await request(400, base, 'POST', {});
        const record = await request(201, base, 'POST', data);
        assert.deepEqual(record, { id: 1, ...data });
        await request(409, base, 'POST', data);
        assert.deepEqual(await request(200, base + 's'), [record]);
        await request(200, base + '/1', 'PUT', { ...data, name: 'Edited' });
        assert.equal((await request(200, base + '/1')).name, 'Edited');
    }
    const enroll = urls.enrollment + '/enroll';
    const ids = { studentId: 1, courseId: 1 };
    await request(400, enroll, 'POST', {});
    await request(404, enroll, 'POST', { ...ids, courseId: 2 });
    const row = await request(201, enroll, 'POST', ids);
    await request(409, enroll, 'POST', ids);
    for (const suffix of ['', '/student/1', '/course/1']) {
        assert.deepEqual(await request(200, enroll + 'ments' + suffix), [row]);
    }
    await request(204, enroll + 'ment/1', 'DELETE');
    for (const name of ['student', 'course']) {
        await request(204, urls[name] + '/' + name + '/1', 'DELETE');
        await request(404, urls[name] + '/' + name + '/1');
    }
    await system.stop('course');
    await request(503, enroll, 'POST', ids);
});

test('Security: discovery, login, protected routes and gateway failure handling', async t => {
    const system = await start(true, true);
    t.after(system.close);
    const registry = system.urls['service-registry'];
    const api = system.urls['api-gateway'] + '/api';
    await request(401, registry + '/register', 'POST', {});
    assert.equal(Object.keys(await request(200, registry + '/services')).length, 4);
    assert.equal((await request(200, registry + '/discover/student-service')).url, system.urls.student);
    await request(404, registry + '/discover/missing');
    const credentials = { username: 'db31717', password: system.password };
    await request(401, api + '/auth/login', 'POST', { ...credentials, password: '' });
    const { token } = await request(200, api + '/auth/login', 'POST', credentials);
    assert.ok(token);
    for (const name of ['students', 'courses', 'enrollments']) {
        const url = api + '/' + name + '/' + name;
        await request(401, url);
        await request(401, url, 'GET', undefined, 'invalid');
        assert.deepEqual(await request(200, url, 'GET', undefined, token), []);
    }
    const { id: studentId } = await request(201, api + '/students/student', 'POST', student, token);
    const { id: courseId } = await request(201, api + '/courses/course', 'POST', course, token);
    await request(201, api + '/enrollments/enroll', 'POST', { studentId, courseId }, token);
    await system.stop('student');
    await request(503, api + '/students/students', 'GET', undefined, token);
});
