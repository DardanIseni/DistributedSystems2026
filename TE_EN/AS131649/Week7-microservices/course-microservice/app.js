const express = require('express');
const sequelize = require('./config/database');
const router = require('./routers/courseRouter');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());
app.use('/', router);

async function start() {
  try {
    await sequelize.sync();
    app.listen(PORT, () => {
      console.log('Course Service running on port ' + PORT);
    });
  } catch (error) {
    console.error('Failed to start Course Service:', error.message);
  }
}

start();
