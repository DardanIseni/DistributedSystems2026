const express = require('express');
const router = express.Router();
const enrollmentService = require('../services/enrollmentService');

router.get('/enrollments', async (req, res) => {
    const enrollments = await enrollmentService.getAllEnrollments();
    res.json(enrollments);
});

router.post('/enrollments', async (req, res) => {
    try {
        const enrollment = await enrollmentService.createEnrollment(req.body);
        res.status(201).json(enrollment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.delete('/enrollments/:id', async (req, res) => {
    const enrollment = await enrollmentService.deleteEnrollment(req.params.id);

    if (!enrollment) {
        return res.status(404).json({ message: 'Enrollment not found' });
    }

    res.json(enrollment);
});

module.exports = router;