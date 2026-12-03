const express = require('express');
const router = express.Router();
const studentService = require('../services/studentService');

router.get('/students', async (req, res) => {
    const students = await studentService.getAllStudents();
    res.json(students);
});

router.get('/student/:id', async (req, res) => {
    const student = await studentService.getStudentById(req.params.id);

    if (!student) {
        return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
});

router.post('/students', async (req, res) => {
    try {
        const student = await studentService.createStudent(req.body);
        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;