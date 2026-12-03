const express = require('express');
const sequelize = require('./config/database');
const router = require('./routers/enrollmentRouter');

const app = express();
const PORT = process.env.PORT || 3003;

app.use(express.json());
app.use('/', router);

async function start() {
  try {
    await sequelize.sync();
    app.listen(PORT, () => {
      console.log('Enrollment Service running on port ' + PORT);
    });
  } catch (error) {
    console.error('Failed to start Enrollment Service:', error.message);
  }
}

start();
