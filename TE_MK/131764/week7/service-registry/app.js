const express = require('express');

const app = express();

app.use(express.json());

const services = Object.create(null);

// Register a service
app.post('/register', (req, res) => {
    const { name, url } = req.body;

    if (!name || !url) {
        return res.status(400).json({
            message: 'Name and URL are required'
        });
    }

    services[name] = url;

    res.status(201).json({
        message: 'Service registered successfully',
        name,
        url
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

    res.json({ url });
});

app.listen(4000, () => {
    console.log('Service Registry running on port 4000');
});