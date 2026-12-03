const express = require('express');
const router = express.Router();
const studentService = require('../services/studentService');

const notFound = (res) => res.status(404).json({ message: 'Student not found' });

router.get('/students', async (req, res) => {
  res.json(await studentService.getAllStudents());
});

// Returns 404 when the student does not exist, so other services
// (e.g. enrollment) can rely on response.ok to check existence
router.get('/student/:id', async (req, res) => {
  const student = await studentService.getStudentById(req.params.id);
  if (!student) return notFound(res);
  res.json(student);
});

router.post('/student', async (req, res) => {
  try {
    const student = await studentService.createStudent(req.body);
    res.status(201).json(student);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.put('/student/:id', async (req, res) => {
  try {
    const student = await studentService.updateStudent(req.params.id, req.body);
    if (!student) return notFound(res);
    res.json(student);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete('/student/:id', async (req, res) => {
  const student = await studentService.deleteStudent(req.params.id);
  if (!student) return notFound(res);
  res.json({ message: 'Student deleted' });
});

module.exports = router;
