const express = require('express');
const axios = require('axios');
const CircuitBreaker = require('./circuitBreaker');

const app = express();

app.use(express.json());

const REGISTRY_URL = 'http://localhost:4000';

const breakers = {
    'student-service': new CircuitBreaker(),
    'course-service': new CircuitBreaker(),
    'enrollment-service': new CircuitBreaker()
};

async function forwardRequest(req, res, serviceName) {
    try {
        const response = await breakers[serviceName].execute(async () => {
            const discovery = await axios.get(
                `${REGISTRY_URL}/discover/${serviceName}`,
                { timeout: 3000 }
            );

            const serviceUrl = discovery.data.url;

            return await axios({
                method: req.method,
                url: serviceUrl + req.originalUrl.replace('/api', ''),
                data: req.body,
                timeout: 3000,
                validateStatus: status => status < 500
            });
        });

        res.status(response.status).json(response.data);

    } catch (error) {
        console.log(serviceName, breakers[serviceName].state);

        res.status(503).json({
            message: 'Service unavailable'
        });
    }
}

// Student Service
app.all(['/api/students', '/api/student/:id'], (req, res) => {
    forwardRequest(req, res, 'student-service');
});

// Course Service
app.all(['/api/courses', '/api/course/:id'], (req, res) => {
    forwardRequest(req, res, 'course-service');
});

// Enrollment Service
app.all(['/api/enrollments', '/api/enrollments/:id'], (req, res) => {
    forwardRequest(req, res, 'enrollment-service');
});

app.listen(3008, () => {
    console.log('API Gateway running on port 3008');
});