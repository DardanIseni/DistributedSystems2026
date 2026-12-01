const express = require('express');

const app = express();

// Allow the server to receive JSON data
app.use(express.json());

// Store service names and their URLs
const services = {};

// Register a service
app.post('/register', (req, res) => {

    // Get the service name and URL from the request body
    const { name, url } = req.body;

    // Save the service in our registry
    services[name] = url;

    console.log(`Registered: ${name} -> ${url}`);

    res.json({
        message: 'Service registered successfully',
        services
    });
});

// Discover a service
app.get('/discover/:name', (req, res) => {

    // Find the URL of the requested service
    const url = services[req.params.name];

    // Return an error if the service is not registered
    if (!url) {
        return res.status(404).json({
            message: 'Service not found'
        });
    }

    // Return the service name and its URL
    res.json({
        name: req.params.name,
        url
    });
});

// List all registered services
app.get('/services', (req, res) => {
    res.json(services);
});

// Start the Service Registry on port 4000
app.listen(4000, () => {
    console.log('Service Registry running on port 4000');
});