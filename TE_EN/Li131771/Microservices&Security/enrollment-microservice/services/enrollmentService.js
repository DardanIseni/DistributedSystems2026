const Enrollment = require('../models/Enrollment');

async function addEnrollment(body) {

    // Check if student exists
    const studentRes = await fetch(
        `http://localhost:3000/student/${body.studentId}`
    );

    if (!studentRes.ok) {
        throw new Error('Student does not exist');
    }

    const student = await studentRes.json();

    // Check if course exists
    const courseRes = await fetch(
        `http://localhost:3002/course/${body.courseId}`
    );

    if (!courseRes.ok) {
        throw new Error('Course does not exist');
    }

    const course = await courseRes.json();

    // Add enrollment
    return await Enrollment.create({
        studentId: student.id,
        courseId: course.id
    });
}

module.exports = {
    addEnrollment
};