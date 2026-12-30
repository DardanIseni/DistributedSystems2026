const http = require('node:http');

function getStudent(port = 3005) {
    return new Promise((resolve, reject) => {
        http.get({ host: '127.0.0.1', port, path: '/student' }, async response => {
            try {
                let body = '';
                for await (const chunk of response.setEncoding('utf8')) body += chunk;
                if (response.statusCode !== 200) throw new Error('HTTP ' + response.statusCode);
                resolve(JSON.parse(body));
            } catch (error) {
                reject(error);
            }
        }).on('error', reject);
    });
}

if (require.main === module) {
    getStudent().then(console.log).catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    });
}
module.exports = getStudent;
