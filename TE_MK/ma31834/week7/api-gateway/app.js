const express = require('express');
const jwt = require('jsonwebtoken');

// Create the API Gateway application
const app = express();

// Allow the application to receive JSON data
app.use(express.json());

// Port on which the API Gateway will run
const PORT = 3008;

// Address of the Service Registry
const REGISTRY_URL = 'http://localhost:4000';

// Secret key used to verify JWT tokens
const JWT_SECRET = process.env.JWT_SECRET || 'my-secret-key';


// ------------------------------------
// 1. SERVICE DISCOVERY
// ------------------------------------

async function discoverService(serviceName) {

    // Ask the Service Registry for the service address
    const response = await fetch(
        `${REGISTRY_URL}/discover/${serviceName}`
    );

    // Check if the request was successful
    if (!response.ok) {
        throw new Error(
            `Could not discover ${serviceName}`
        );
    }

    // Convert the response into a JavaScript object
    const data = await response.json();

    // Check if the service has a registered URL
    if (!data.url) {
        throw new Error(
            `No URL registered for ${serviceName}`
        );
    }

    // Return the address of the requested service
    return data.url;
}


// ------------------------------------
// 2. JWT AUTHENTICATION
// ------------------------------------

function authenticateToken(req, res, next) {

    // Get the Authorization header from the request
    const authHeader = req.headers.authorization;

    // Extract the token from "Bearer TOKEN"
    const token = authHeader && authHeader.split(' ')[1];

    // Reject the request if no token is provided
    if (!token) {
        return res.status(401).json({
            message: 'Access denied. Token is required.'
        });
    }

    try {
        // Check if the token is valid
        const decoded = jwt.verify(token, JWT_SECRET);

        // Store the decoded user information in the request
        req.user = decoded;

        // Continue to the next middleware
        next();

    } catch (error) {

        // Reject invalid or expired tokens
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
            // Find the service address using the Service Registry
            const serviceUrl = await discoverService(serviceName);

            // Build the URL to which we will forward the request
            const targetUrl = new URL(
                req.url,
                serviceUrl.endsWith('/')
                    ? serviceUrl
                    : serviceUrl + '/'
            );

            // Prepare the request headers
            const headers = {
                'Content-Type': 'application/json'
            };

            // Forward the authorization token if one exists
            if (req.headers.authorization) {
                headers.Authorization = req.headers.authorization;
            }

            // Send the request to the actual microservice
            const response = await fetch(targetUrl, {
                method: req.method,
                headers,

                // GET and HEAD requests do not need a body
                body: ['GET', 'HEAD'].includes(req.method)
                    ? undefined
                    : JSON.stringify(req.body),

                // Stop waiting after 5 seconds
                signal: AbortSignal.timeout(5000)
            });

            // Read the response from the microservice
            const responseText = await response.text();

            // Use the same HTTP status as the microservice
            res.status(response.status);

            // If there is no response body, end the request
            if (!responseText) {
                return res.end();
            }

            // Return JSON if possible, otherwise return plain text
            try {
                const data = JSON.parse(responseText);
                return res.json(data);
            } catch {
                return res.send(responseText);
            }

        } catch (error) {

            // Display the error in the terminal
            console.error(
                `[Gateway] ${serviceName} error:`,
                error.message
            );

            // Inform the client that the service is unavailable
            return res.status(503).json({
                message: `${serviceName} is unavailable`
            });
        }
    };
}


// ------------------------------------
// 4. AUTH SERVICE (PUBLIC)
// ------------------------------------

// Login does not require a token
// The Auth Service generates and returns the token
app.use(
    '/api/auth',
    proxy('auth-service')
);


// ------------------------------------
// 5. STUDENT SERVICE (PROTECTED)
// ------------------------------------

// Verify the token before forwarding the request
app.use(
    '/api/students',
    authenticateToken,
    proxy('student-service')
);


// ------------------------------------
// 6. COURSE SERVICE (PROTECTED)
// ------------------------------------

// Only authenticated users can access courses through the Gateway
app.use(
    '/api/courses',
    authenticateToken,
    proxy('course-service')
);


// ------------------------------------
// 7. ENROLLMENT SERVICE (PROTECTED)
// ------------------------------------

// Only authenticated users can access enrollments through the Gateway
app.use(
    '/api/enrollments',
    authenticateToken,
    proxy('enrollment-service')
);


// Start the API Gateway
app.listen(PORT, () => {
    console.log(`API Gateway running on port ${PORT}`);
});