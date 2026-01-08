const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
    exam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Exam',
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    marks: {
        type: Map,
        of: Number // Map of Subject Name -> Marks (e.g., "Math": 95)
    },
    totalMarks: { type: Number },
    percentage: { type: Number },
    grade: { type: String } // Calculated grade (A, B, C...)
});

module.exports = mongoose.model('Result', ResultSchema);
