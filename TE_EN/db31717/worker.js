const app = require('./' + process.argv[2] + '/app');
const server = app.listen(Number(process.argv[3]), '127.0.0.1', error => {
    if (error) throw error;
    process.send('http://127.0.0.1:' + server.address().port);
});
process.on('disconnect', () => server.close());
