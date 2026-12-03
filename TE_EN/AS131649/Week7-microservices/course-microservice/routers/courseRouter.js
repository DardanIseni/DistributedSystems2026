const express = require('express');
const router = express.Router();
const courseService = require('../services/courseService');

const notFound = (res) => res.status(404).json({ message: 'Course not found' });

router.get('/courses', async (req, res) => {
  res.json(await courseService.getAllCourses());
});

router.get('/course/:id', async (req, res) => {
  const course = await courseService.getCourse(req.params.id);
  if (!course) return notFound(res);
  res.json(course);
});

router.post('/course', async (req, res) => {
  try {
    const course = await courseService.createCourse(req.body);
    res.status(201).json(course);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.put('/course/:id', async (req, res) => {
  try {
    const course = await courseService.updateCourse(req.params.id, req.body);
    if (!course) return notFound(res);
    res.json(course);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete('/course/:id', async (req, res) => {
  const course = await courseService.deleteCourse(req.params.id);
  if (!course) return notFound(res);
  res.json({ message: 'Course deleted' });
});

module.exports = router;
