const express = require('express');
const sequelize = require('./config/database');
const enrollmentRouter = require('./routers/enrollmentRouter');

const app = express();

app.use(express.json());
app.use('/', enrollmentRouter);

sequelize.sync().then(() => {
    app.listen(3003, () => {
        console.log('Enrollment Service running on port 3003');
    });
});