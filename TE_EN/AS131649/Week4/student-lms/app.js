const express = require('express');
const sequelize = require('./config/database');
const Student = require('./models/Student');

const app = express();
const PORT = 3005;

app.use(express.json());

// GET all students
app.get('/students', async (req, res) => {
  const students = await Student.findAll();
  res.json(students);
});

// CREATE a student
app.post('/student', async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET student by id (lab task)
// If no student has that id -> respond with an error, otherwise return the object
app.get('/students/:id', async (req, res) => {
  const student = await Student.findByPk(req.params.id);

  if (!student) {
    return res.status(404).json({ error: `Student with id ${req.params.id} not found` });
  }

  res.json(student);
});

async function start() {
  try {
    await sequelize.sync();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
  }
}

start();
