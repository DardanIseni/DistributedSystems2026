const express = require('express');
const jwt = require('jsonwebtoken');

// Import our predefined users
const users = require('./config/users');

const app = express();

// Allow the server to receive JSON data
app.use(express.json());

// Must match the secret key used by the API Gateway
const JWT_SECRET = 'my-secret-key';

// Login endpoint
app.post('/login', (req, res) => {

    // Get the username and password from the request
    const { username, password } = req.body;

    // Find a user with matching credentials
    const user = users.find(
        u => u.username === username &&
             u.password === password
    );

    // Reject the login if the credentials are incorrect
    if (!user) {
        return res.status(401).json({
            message: 'Invalid credentials'
        });
    }

    // Generate a JWT token containing user information
    const token = jwt.sign(
        {
            id: user.id,
            username: user.username,
            role: user.role
        },
        JWT_SECRET,
        {
            // The token is valid for one hour
            expiresIn: '1h'
        }
    );

    // Return the generated token to the client
    res.json({
        message: 'Login successful',
        token
    });
});

// Check whether the Authentication Service is running
app.get('/health', (req, res) => {
    res.json({
        service: 'Auth Service',
        status: 'running'
    });
});

// Start the Authentication Service on port 3001
app.listen(3001, () => {
    console.log('Auth Service running on port 3001');
});