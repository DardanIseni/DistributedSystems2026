const Student = require('../models/Student');

async function getAllStudents() {
  return await Student.findAll();
}

async function getStudentById(id) {
  return await Student.findByPk(id);
}

async function createStudent(body) {
  return await Student.create({ name: body.name, email: body.email });
}

async function updateStudent(id, body) {
  const student = await Student.findByPk(id);
  if (!student) return null;
  await student.update({ name: body.name, email: body.email });
  return student;
}

async function deleteStudent(id) {
  const student = await Student.findByPk(id);
  if (!student) return null;
  await student.destroy();
  return student;
}

module.exports = { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent };
