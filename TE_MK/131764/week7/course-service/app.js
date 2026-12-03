const express = require('express');
const sequelize = require('./config/database');
const courseRouter = require('./routers/courseRouter');

const app = express();

app.use(express.json());
app.use('/', courseRouter);

sequelize.sync().then(() => {
    app.listen(3002, () => {
        console.log('Course Service running on port 3002');
    });
});