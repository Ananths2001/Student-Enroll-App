const mongoose = require('mongoose');

const FeeStructureSchema = new mongoose.Schema({
    name: { type: String, required: true },
    amount: { type: Number, required: true },
    grade: { type: String, required: true }, // "All" or specific grade like "10th"
    dueDate: { type: Date, required: true },
    description: { type: String }
});

module.exports = mongoose.model('FeeStructure', FeeStructureSchema);
