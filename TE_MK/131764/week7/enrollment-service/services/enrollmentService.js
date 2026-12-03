const Enrollment = require('../models/Enrollment');
const axios = require('axios');

async function getAllEnrollments() {
    return await Enrollment.findAll();
}

async function createEnrollment(body) {
    await axios.get(
        `http://localhost:3000/student/${body.studentId}`
    );

    await axios.get(
        `http://localhost:3002/course/${body.courseId}`
    );

    return await Enrollment.create(body);
}

async function deleteEnrollment(id) {
    const enrollment = await Enrollment.findById(id);

    if (!enrollment) {
        return null;
    }

    await enrollment.destroy();

    return enrollment;
}

module.exports = {
    getAllEnrollments,
    createEnrollment,
    deleteEnrollment
};