const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
    const { username, password } = req.body || {};
    if (username !== 'db31717' || !password || password !== process.env.DEMO_PASSWORD) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
});
app.get('/health', (req, res) => res.json({ status: 'running' }));
module.exports = app;
