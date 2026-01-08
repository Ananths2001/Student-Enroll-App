const express = require('express');
const router = express.Router();
const Exam = require('../models/Exam');
const Result = require('../models/Result');
const Student = require('../models/Student');
const auth = require('../middleware/authMiddleware');

// @route   POST api/exams
// @desc    Create a new exam
router.post('/', auth, async (req, res) => {
    try {
        const { name, grade, date, subjects } = req.body;
        const newExam = new Exam({ name, grade, date, subjects });
        await newExam.save();
        res.json(newExam);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/exams
// @desc    Get all exams
router.get('/', auth, async (req, res) => {
    try {
        const exams = await Exam.find().sort({ date: -1 });
        res.json(exams);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/exams/results
// @desc    Save marks for a student
router.post('/results', auth, async (req, res) => {
    try {
        const { examId, studentId, marks } = req.body;
        
        // Calculate totals
        const marksArray = Array.from(Object.values(marks));
        const totalMarks = marksArray.reduce((a, b) => a + Number(b), 0);
        const percentage = marksArray.length > 0 ? totalMarks / marksArray.length : 0;
        
        let gradeLetter = 'F';
        if (percentage >= 90) gradeLetter = 'A+';
        else if (percentage >= 80) gradeLetter = 'A';
        else if (percentage >= 70) gradeLetter = 'B';
        else if (percentage >= 60) gradeLetter = 'C';
        else if (percentage >= 50) gradeLetter = 'D';

        let result = await Result.findOne({ exam: examId, student: studentId });

        if (result) {
            result.marks = marks;
            result.totalMarks = totalMarks;
            result.percentage = percentage;
            result.grade = gradeLetter;
            await result.save();
        } else {
            result = new Result({
                exam: examId,
                student: studentId,
                marks,
                totalMarks,
                percentage,
                grade: gradeLetter
            });
            await result.save();
        }

        res.json(result);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/exams/results/:examId
// @desc    Get all results for a specific exam
router.get('/results/:examId', auth, async (req, res) => {
    try {
        const results = await Result.find({ exam: req.params.examId })
            .populate('student', ['name', 'grade', 'section']);
        res.json(results);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
