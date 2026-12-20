const express = require('express');
const router = express.Router();

const enrollmentService = require('../services/enrollmentService');

router.post('/enroll', async (req, res) => {
    try {
        const enroll = await enrollmentService.addEnrollment(req.body);

        res.status(201).json(enroll);
    } catch (e) {
        res.status(400).json({
            message: e.message
        });
    }
});

module.exports = router;