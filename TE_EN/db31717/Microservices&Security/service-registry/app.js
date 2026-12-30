const express = require('express');
const app = express();
const services = new Map();
app.use(express.json());

app.post('/register', (req, res) => {
    if (req.get('Authorization') !== 'Bearer ' + process.env.REGISTRY_KEY) {
        return res.sendStatus(401);
    }
    const { name, url } = req.body || {};
    if (!['student', 'course', 'enrollment', 'auth'].some(s => name === s + '-service') ||
        typeof url !== 'string' || !/^http:\/\/127\.0\.0\.1:\d+$/.test(url)) {
        return res.sendStatus(400);
    }
    services.set(name, url);
    res.sendStatus(201);
});
app.get('/services', (req, res) => res.json(Object.fromEntries(services)));
app.get('/discover/:name', (req, res) => {
    const name = req.params.name;
    if (!services.has(name)) return res.sendStatus(404);
    res.json({ name, url: services.get(name) });
});
module.exports = app;
