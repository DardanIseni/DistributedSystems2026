const express = require('express');
const sequelize = require('./config/database');
const Student = require('./models/Student');

const app = express();
const PORT = 3005;

app.use(express.json());

// Helper: find a student by id or send 404
async function findStudentOr404(id, res) {
  const student = await Student.findByPk(id);
  if (!student) {
    res.status(404).json({ error: `Student with id ${id} not found` });
    return null;
  }
  return student;
}

// GET all students
app.get('/students', async (req, res) => {
  const students = await Student.findAll();
  res.json(students);
});

// GET student by id
app.get('/students/:id', async (req, res) => {
  const student = await findStudentOr404(req.params.id, res);
  if (student) res.json(student);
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

// UPDATE a student (HW1)
app.put('/students/:id', async (req, res) => {
  const student = await findStudentOr404(req.params.id, res);
  if (!student) return;

  try {
    const { name, email } = req.body;
    await student.update({ name, email });
    res.json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE a student (HW1)
app.delete('/students/:id', async (req, res) => {
  const student = await findStudentOr404(req.params.id, res);
  if (!student) return;

  await student.destroy();
  res.json({ message: `Student with id ${req.params.id} deleted` });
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
