const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['Present', 'Absent', 'Late', 'Excused'],
        default: 'Present'
    },
    remarks: {
        type: String
    }
});

// Prevent duplicate attendance for the same student on the same date (optional logic, but good for data integrity)
// For simplicity, we might trust the frontend sends unique dates, or handle upserts.
// AttendanceSchema.index({ student: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
