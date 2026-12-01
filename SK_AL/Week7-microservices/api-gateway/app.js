
const express = require('express');

const app = express();

app.use(express.json());

// Student Service
app.use('/api/students', async (req, res) => {
    try {
        const response = await fetch(
            `http://localhost:3000${req.url}`,
            {
                method: req.method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: ['GET', 'HEAD'].includes(req.method)
                    ? undefined
                    : JSON.stringify(req.body)
            }
        );

        const data = await response.json();

        res.status(response.status).json(data);

    } catch (error) {
        res.status(503).json({
            message: 'Student Service is unavailable'
        });
    }
});

// Course Service
app.use('/api/courses', async (req, res) => {
    try {
        const response = await fetch(
            `http://localhost:3002${req.url}`,
            {
                method: req.method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: ['GET', 'HEAD'].includes(req.method)
                    ? undefined
                    : JSON.stringify(req.body)
            }
        );

        const data = await response.json();

        res.status(response.status).json(data);

    } catch (error) {
        res.status(503).json({
            message: 'Course Service is unavailable'
        });
    }
});

// Enrollment Service
app.use('/api/enrollments', async (req, res) => {
    try {
        const response = await fetch(
            `http://localhost:3003${req.url}`,
            {
                method: req.method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: ['GET', 'HEAD'].includes(req.method)
                    ? undefined
                    : JSON.stringify(req.body)
            }
        );

        const data = await response.json();

        res.status(response.status).json(data);

    } catch (error) {
        res.status(503).json({
            message: 'Enrollment Service is unavailable'
        });
    }
});

app.listen(3008, () => {
    console.log('API Gateway running on port 3008');
});
