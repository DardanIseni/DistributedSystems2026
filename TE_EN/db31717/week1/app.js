const app = require('express')();

app.get('/', (req, res) => res.json({ msg: 'Hello World' }));

if (require.main === module) {
    app.listen(3000, '127.0.0.1', () => console.log('Listening on port 3000'));
}
module.exports = app;
