const mongoose = require('mongoose');

const ExamSchema = new mongoose.Schema({
    name: { type: String, required: true }, // e.g., "Mid-Term 2025"
    grade: { type: String, required: true }, // e.g., "10th"
    date: { type: Date, required: true },
    subjects: [{ type: String, required: true }] // e.g., ["Math", "Science", "English"]
});

module.exports = mongoose.model('Exam', ExamSchema);
