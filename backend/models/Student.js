const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    grade: { type: String, required: true }, // e.g., "10th", "A-Level"
    section: { type: String }, // e.g., "A", "B"
    gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Other' },
    dob: { type: Date },
    enrollment_date: { type: Date, default: Date.now },
    parent_contact: { type: String, required: true }
});

module.exports = mongoose.model('Student', StudentSchema);
