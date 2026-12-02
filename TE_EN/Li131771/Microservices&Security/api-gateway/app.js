
const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();

app.use(express.json());

// Configuration
const PORT = 3008;
const REGISTRY_URL = 'http://localhost:4000';

// Must match the JWT secret used by the Auth Service.
// For this classroom demo, both services use the same secret.
const JWT_SECRET = process.env.JWT_SECRET || 'my-secret-key';

// ------------------------------------
// 1. SERVICE DISCOVERY
// ------------------------------------

async function discoverService(serviceName) {
    const response = await fetch(
        `${REGISTRY_URL}/discover/${serviceName}`
    );

    if (!response.ok) {
        throw new Error(
            `Could not discover ${serviceName}`
        );
    }

    const data = await response.json();

    if (!data.url) {
        throw new Error(
            `No URL registered for ${serviceName}`
        );
    }

    return data.url;
}

// ------------------------------------
// 2. JWT AUTHENTICATION
// ------------------------------------

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;

    // Expected format: Bearer TOKEN
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Access denied. Token is required.'
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        // Make user information available to later middleware
        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token.'
        });
    }
}

// ------------------------------------
// 3. GENERIC SERVICE PROXY
// ------------------------------------

function proxy(serviceName) {
    return async (req, res) => {
        try {
            // Discover service URL from the Registry
            const serviceUrl = await discoverService(serviceName);

            // Forward the remaining path and query parameters
            const targetUrl = new URL(
                req.url,
                serviceUrl.endsWith('/')
                    ? serviceUrl
                    : serviceUrl + '/'
            );

            // Prepare request headers
            const headers = {
                'Content-Type': 'application/json'
            };

            // Forward Authorization header if provided
            if (req.headers.authorization) {
                headers.Authorization = req.headers.authorization;
            }

            // Forward request to the actual microservice
            const response = await fetch(targetUrl, {
                method: req.method,
                headers,
                body: ['GET', 'HEAD'].includes(req.method)
                    ? undefined
                    : JSON.stringify(req.body),
                signal: AbortSignal.timeout(5000)
            });

            // Read response without assuming it is JSON
            const responseText = await response.text();

            res.status(response.status);

            if (!responseText) {
                return res.end();
            }

            try {
                const data = JSON.parse(responseText);
                return res.json(data);
            } catch {
                return res.send(responseText);
            }

        } catch (error) {
            console.error(
                `[Gateway] ${serviceName} error:`,
                error.message
            );

            return res.status(503).json({
                message: `${serviceName} is unavailable`
            });
        }
    };
}

// ------------------------------------
// 4. AUTH SERVICE (PUBLIC)
// ------------------------------------

// Login does NOT require JWT.
// Auth Service generates and returns the token.
app.use(
    '/api/auth',
    proxy('auth-service')
);

// ------------------------------------
// 5. STUDENT SERVICE (PROTECTED)
// ------------------------------------

app.use(
    '/api/students',
    authenticateToken,
    proxy('student-service')
);

// ------------------------------------
// 6. COURSE SERVICE (PROTECTED)
// ------------------------------------

app.use(
    '/api/courses',
    authenticateToken,
    proxy('course-service')
);

// ------------------------------------
// 7. ENROLLMENT SERVICE (PROTECTED)
// ------------------------------------

app.use(
    '/api/enrollments',
    authenticateToken,
    proxy('enrollment-service')
);

// ------------------------------------
// 8. START API GATEWAY
// ------------------------------------

app.listen(PORT, () => {
    console.log(`API Gateway running on port ${PORT}`);
});
