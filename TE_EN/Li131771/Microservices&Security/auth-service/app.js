const express = require('express');
const jwt = require('jsonwebtoken');
const users = require('./config/users');

const app = express();

app.use(express.json());

const JWT_SECRET = 'my-secret-key';

// Login
app.post('/login', (req, res) => {

    const { username, password } = req.body;

    const user = users.find(
        u => u.username === username &&
             u.password === password
    );

    if (!user) {
        return res.status(401).json({
            message: 'Invalid credentials'
        });
    }

    const token = jwt.sign(
        {
            id: user.id,
            username: user.username,
            role: user.role
        },
        JWT_SECRET,
        {
            expiresIn: '1h'
        }
    );

    res.json({
        message: 'Login successful',
        token
    });
});

// Verify endpoint (optional for later use)
app.get('/health', (req, res) => {
    res.json({
        service: 'Auth Service',
        status: 'running'
    });
});

app.listen(3001, () => {
    console.log('Auth Service running on port 3001');
});