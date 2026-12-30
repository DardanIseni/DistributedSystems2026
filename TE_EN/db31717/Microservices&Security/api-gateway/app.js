const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());

function authenticate(req, res, next) {
    const token = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '')?.[1];
    try {
        jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        next();
    } catch {
        res.status(401).json({ message: 'Valid bearer token required' });
    }
}

function proxy(service) {
    return async (req, res) => {
        try {
            const signal = AbortSignal.timeout(5000);
            const discovery = await fetch(process.env.REGISTRY_URL + '/discover/' + service, { signal });
            if (!discovery.ok) throw new Error('Service not registered');
            const { url } = await discovery.json();
            const target = new URL(url);
            target.pathname = req.path;
            target.search = new URL(req.url, url).search;
            const response = await fetch(target, {
                method: req.method, signal, redirect: 'error',
                headers: { 'Content-Type': 'application/json' },
                body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body)
            });
            res.status(response.status).type(response.headers.get('content-type') || 'text/plain')
                .send(await response.text());
        } catch {
            res.status(503).json({ message: service + ' unavailable' });
        }
    };
}

app.use('/api/auth', proxy('auth-service'));
for (const name of ['student', 'course', 'enrollment']) {
    app.use('/api/' + name + 's', authenticate, proxy(name + '-service'));
}
module.exports = app;
