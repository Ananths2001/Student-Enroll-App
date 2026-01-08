const mongoose = require('mongoose');

const FeeTransactionSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    feeStructure: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeStructure',
        required: true
    },
    amountPaid: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    paymentMethod: { 
        type: String, 
        enum: ['Cash', 'Card', 'Online', 'Bank Transfer'],
        default: 'Cash'
    },
    remarks: { type: String }
});

module.exports = mongoose.model('FeeTransaction', FeeTransactionSchema);
