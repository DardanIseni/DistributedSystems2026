
const express = require('express');

const app = express();

app.use(express.json());

// Our service registry
const services = {};

// Register a service
app.post('/register', (req, res) => {

    const { name, url } = req.body;

    services[name] = url;

    console.log(`Registered: ${name} -> ${url}`);

    res.json({
        message: 'Service registered successfully',
        services
    });
});

// Discover a service
app.get('/discover/:name', (req, res) => {

    const url = services[req.params.name];

    if (!url) {
        return res.status(404).json({
            message: 'Service not found'
        });
    }

    res.json({
        name: req.params.name,
        url
    });
});

// List all services
app.get('/services', (req, res) => {
    res.json(services);
});

app.listen(4000, () => {
    console.log('Service Registry running on port 4000');
});
