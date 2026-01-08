const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Filter = require('express-validator').check; // Not used directly here, but good practice
const { check, validationResult } = require('express-validator');
const Student = require('../models/Student');

// @route   POST api/students
// @desc    Add new student
// @access  Private
router.post('/', [auth, [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Valid email is required').isEmail(),
    check('phone', 'Phone is required').not().isEmpty(),
    check('grade', 'Grade is required').not().isEmpty(),
    check('parent_contact', 'Parent contact is required').not().isEmpty()
]], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, phone, grade, section, parent_contact } = req.body;

    try {
        const newStudent = new Student({
            name,
            email,
            phone,
            grade,
            section,
            parent_contact
        });

        const student = await newStudent.save();
        res.json(student);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/students
// @desc    Get all students (with optional filtering)
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const { grade, section, search } = req.query;
        let query = {};

        if (grade) query.grade = grade;
        if (section) query.section = section;
        if (search) {
             query.name = { $regex: search, $options: 'i' };
        }

        const students = await Student.find(query).sort({ enrollment_date: -1 });
        res.json(students);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/students/:id
// @desc    Update student
// @access  Private
router.put('/:id', auth, async (req, res) => {
    const { name, email, phone, grade, section, parent_contact } = req.body;

    // Build student object
    const studentFields = {};
    if (name) studentFields.name = name;
    if (email) studentFields.email = email;
    if (phone) studentFields.phone = phone;
    if (grade) studentFields.grade = grade;
    if (section) studentFields.section = section;
    if (parent_contact) studentFields.parent_contact = parent_contact;

    try {
        let student = await Student.findById(req.params.id);

        if (!student) return res.status(404).json({ msg: 'Student not found' });

        student = await Student.findByIdAndUpdate(
            req.params.id,
            { $set: studentFields },
            { new: true }
        );

        res.json(student);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/students/:id
// @desc    Delete student
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        let student = await Student.findById(req.params.id);

        if (!student) return res.status(404).json({ msg: 'Student not found' });

        await Student.findByIdAndDelete(req.params.id);

        res.json({ msg: 'Student removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
