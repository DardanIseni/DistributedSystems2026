const { fork } = require('node:child_process');
const { once } = require('node:events');
const { randomBytes } = require('node:crypto');

const secret = () => randomBytes(32).toString('hex');

async function start(secure, temporary = false) {
    const children = new Map();
    const urls = {};
    const password = process.env.DEMO_PASSWORD || secret();
    const JWT_SECRET = process.env.JWT_SECRET || secret();
    const REGISTRY_KEY = secret();

    async function stop(name) {
        const child = children.get(name);
        if (!child || child.exitCode !== null || child.signalCode !== null) return;
        const exited = once(child, 'exit');
        child.kill();
        await exited;
    }
    const close = () => Promise.all([...children.keys()].map(stop));

    async function launch(name, port, settings = {}) {
        const folder = ['student', 'course', 'enrollment'].includes(name)
            ? 'Week7-microservices/' + name + '-microservice'
            : 'Microservices&Security/' + name;
        const child = fork(__dirname + '/worker.js', [folder, temporary ? 0 : port], {
            env: { DATA_DIR: temporary ? ':memory:' : process.env.DATA_DIR, ...settings }
        });
        children.set(name, child);
        urls[name] = await new Promise((resolve, reject) => {
            child.once('message', resolve);
            child.once('error', reject);
            child.once('exit', () => reject(new Error(name + ' failed to start on port ' + port)));
        });
        if (secure && !['service-registry', 'api-gateway'].includes(name)) {
            const response = await fetch(urls['service-registry'] + '/register', {
                method: 'POST',
                headers: { Authorization: 'Bearer ' + REGISTRY_KEY, 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name === 'auth-service' ? name : name + '-service', url: urls[name] })
            });
            if (!response.ok) throw new Error('Registration failed for ' + name);
        }
    }

    try {
        if (secure) await launch('service-registry', 4000, { REGISTRY_KEY });
        await launch('student', 3000);
        await launch('course', 3002);
        await launch('enrollment', 3003, { STUDENT_URL: urls.student, COURSE_URL: urls.course });
        if (secure) {
            await launch('auth-service', 3001, { JWT_SECRET, DEMO_PASSWORD: password });
            await launch('api-gateway', 3008, { JWT_SECRET, REGISTRY_URL: urls['service-registry'] });
        }
        return { urls, password, stop, close };
    } catch (error) {
        await close();
        throw error;
    }
}

if (require.main === module) {
    const secure = process.argv[2] === 'secure';
    start(secure).then(({ urls, password, close }) => {
        console.table(urls);
        if (secure && !process.env.DEMO_PASSWORD) console.log('Temporary db31717 password:', password);
        process.once('SIGINT', close);
        process.once('SIGTERM', close);
    }).catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    });
}
module.exports = start;
