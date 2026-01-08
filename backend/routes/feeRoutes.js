const express = require('express');
const router = express.Router();
const FeeStructure = require('../models/FeeStructure');
const FeeTransaction = require('../models/FeeTransaction');
const Student = require('../models/Student');
const auth = require('../middleware/authMiddleware');

// @route   POST api/fees/structure
// @desc    Create a new fee structure
router.post('/structure', auth, async (req, res) => {
    try {
        const { name, amount, grade, dueDate, description } = req.body;
        const newFee = new FeeStructure({ name, amount, grade, dueDate, description });
        await newFee.save();
        res.json(newFee);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/fees/structure
// @desc    Get all fee structures
router.get('/structure', auth, async (req, res) => {
    try {
        const fees = await FeeStructure.find().sort({ dueDate: 1 });
        res.json(fees);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/fees/pay
// @desc    Record a payment
router.post('/pay', auth, async (req, res) => {
    try {
        const { studentId, feeStructureId, amountPaid, paymentMethod, remarks } = req.body;
        
        const transaction = new FeeTransaction({
            student: studentId,
            feeStructure: feeStructureId,
            amountPaid,
            paymentMethod,
            remarks
        });

        await transaction.save();
        res.json(transaction);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/fees/student/:id
// @desc    Get fee status for a student (Applicable fees vs Paid)
router.get('/student/:id', auth, async (req, res) => {
    try {
        const studentId = req.params.id;
        const student = await Student.findById(studentId);
        
        if (!student) return res.status(404).json({ msg: 'Student not found' });

        // 1. Find all fees applicable to this student (Match grade or "All")
        const applicableFees = await FeeStructure.find({
            $or: [{ grade: 'All' }, { grade: student.grade }]
        });

        // 2. Find all payments made by this student
        const transactions = await FeeTransaction.find({ student: studentId });

        // 3. Calculate status for each fee
        const feeStatus = applicableFees.map(fee => {
            // Find payments for this specific fee
            const paid = transactions
                .filter(t => t.feeStructure.toString() === fee._id.toString())
                .reduce((acc, curr) => acc + curr.amountPaid, 0);

            return {
                ...fee._doc,
                paid,
                balance: fee.amount - paid,
                status: paid >= fee.amount ? 'Paid' : (paid > 0 ? 'Partial' : 'Pending')
            };
        });

        res.json(feeStatus);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
