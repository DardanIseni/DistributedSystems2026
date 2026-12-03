const express = require('express');
const sequelize = require('./config/database');
const router = require('./routers/studentRouter');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/', router);

async function start() {
  try {
    await sequelize.sync();
    app.listen(PORT, () => {
      console.log('Student Service running on port ' + PORT);
    });
  } catch (error) {
    console.error('Failed to start Student Service:', error.message);
  }
}

start();
