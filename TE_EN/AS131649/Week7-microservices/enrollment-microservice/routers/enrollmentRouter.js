const express = require('express');
const router = express.Router();
const enrollmentService = require('../services/enrollmentService');

// Sends the right status code for errors thrown by the service
function handleError(res, e) {
  res.status(e.status || 500).json({ message: e.message });
}

router.post('/enroll', async (req, res) => {
  try {
    const enrollment = await enrollmentService.addEnrollment(req.body);
    res.status(201).json(enrollment);
  } catch (e) {
    handleError(res, e);
  }
});

router.get('/enrollments', async (req, res) => {
  res.json(await enrollmentService.getAllEnrollments());
});

router.get('/enrollments/student/:studentId', async (req, res) => {
  try {
    res.json(await enrollmentService.getStudentCourses(req.params.studentId));
  } catch (e) {
    handleError(res, e);
  }
});

router.get('/enrollments/course/:courseId', async (req, res) => {
  try {
    res.json(await enrollmentService.getCourseStudents(req.params.courseId));
  } catch (e) {
    handleError(res, e);
  }
});

router.delete('/enrollment/:id', async (req, res) => {
  const enrollment = await enrollmentService.deleteEnrollment(req.params.id);
  if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });
  res.json({ message: 'Enrollment deleted' });
});

module.exports = router;
