const http = require('node:http');

function createServer() {
    return http.createServer((req, res) => {
        const found = req.method === 'GET' && req.url === '/student';
        res.writeHead(found ? 200 : 404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(found
            ? { id: 'db31717', name: 'Dren Bajrami' }
            : { message: 'Not found' }));
    });
}

if (require.main === module) {
    createServer().listen(3005, '127.0.0.1', () => console.log('Listening on port 3005'));
}
module.exports = createServer;
