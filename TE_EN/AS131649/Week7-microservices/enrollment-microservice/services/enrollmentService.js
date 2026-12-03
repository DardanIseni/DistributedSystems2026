const Enrollment = require('../models/Enrollment');

// URLs of the other microservices (can be overridden with env variables)
const STUDENT_SERVICE = process.env.STUDENT_SERVICE_URL || 'http://localhost:3000';
const COURSE_SERVICE = process.env.COURSE_SERVICE_URL || 'http://localhost:3002';

// Error that carries an HTTP status code for the router
class ServiceError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Calls another service; returns parsed JSON, or null on 404
async function fetchFromService(url, serviceName) {
  let res;
  try {
    res = await fetch(url);
  } catch {
    throw new ServiceError(`${serviceName} is unavailable`, 503);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new ServiceError(`${serviceName} returned ${res.status}`, 502);
  return await res.json();
}

async function getStudent(id) {
  return fetchFromService(`${STUDENT_SERVICE}/student/${id}`, 'Student Service');
}

async function getCourse(id) {
  return fetchFromService(`${COURSE_SERVICE}/course/${id}`, 'Course Service');
}

async function addEnrollment(body) {
  const { studentId, courseId } = body;
  if (!studentId || !courseId) {
    throw new ServiceError('studentId and courseId are required', 400);
  }

  const student = await getStudent(studentId);
  if (!student) throw new ServiceError('Student does not exist', 404);

  const course = await getCourse(courseId);
  if (!course) throw new ServiceError('Course does not exist', 404);

  const existing = await Enrollment.findOne({ where: { studentId: student.id, courseId: course.id } });
  if (existing) throw new ServiceError('Student is already enrolled in this course', 409);

  return await Enrollment.create({ studentId: student.id, courseId: course.id });
}

async function getAllEnrollments() {
  return await Enrollment.findAll();
}

// All courses a student is enrolled in, with course details from Course Service
async function getStudentCourses(studentId) {
  const student = await getStudent(studentId);
  if (!student) throw new ServiceError('Student does not exist', 404);

  const enrollments = await Enrollment.findAll({ where: { studentId } });
  const courses = await Promise.all(enrollments.map((e) => getCourse(e.courseId)));

  return { student, courses: courses.filter(Boolean) };
}

// All students enrolled in a course, with student details from Student Service
async function getCourseStudents(courseId) {
  const course = await getCourse(courseId);
  if (!course) throw new ServiceError('Course does not exist', 404);

  const enrollments = await Enrollment.findAll({ where: { courseId } });
  const students = await Promise.all(enrollments.map((e) => getStudent(e.studentId)));

  return { course, students: students.filter(Boolean) };
}

async function deleteEnrollment(id) {
  const enrollment = await Enrollment.findByPk(id);
  if (!enrollment) return null;
  await enrollment.destroy();
  return enrollment;
}

module.exports = {
  addEnrollment,
  getAllEnrollments,
  getStudentCourses,
  getCourseStudents,
  deleteEnrollment
};
