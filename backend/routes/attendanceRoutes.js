const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const auth = require('../middleware/authMiddleware');

// @route   POST api/attendance
// @desc    Mark attendance (Single or Bulk)
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { date, records } = req.body; // records: [{ studentId, status, remarks }]
        
        // This is a basic bulk write. In a real world, we might want to use bulkWrite for performance.
        // For simplicity: loop and update/upsert
        const promises = records.map(async (record) => {
            const { studentId, status, remarks } = record;
            
            // Normalize date to start of day to avoid time issues
            const d = new Date(date);
            d.setHours(0,0,0,0);

            let attendance = await Attendance.findOne({ student: studentId, date: d });
            
            if (attendance) {
                attendance.status = status;
                attendance.remarks = remarks;
                await attendance.save();
            } else {
                attendance = new Attendance({
                    student: studentId,
                    date: d,
                    status,
                    remarks
                });
                await attendance.save();
            }
            return attendance;
        });

        await Promise.all(promises);
        res.json({ msg: 'Attendance marked successfully' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/attendance/:date
// @desc    Get attendance for a specific date
// @access  Private
router.get('/date/:date', auth, async (req, res) => {
    try {
        const d = new Date(req.params.date);
        d.setHours(0,0,0,0);
        
        // Find for this date. We might also want to search range [d, d+24h)
        const nextDay = new Date(d);
        nextDay.setDate(d.getDate() + 1);

        const attendance = await Attendance.find({
            date: {
                $gte: d,
                $lt: nextDay
            }
        }).populate('student', ['name', 'grade', 'section']);
        
        res.json(attendance);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
