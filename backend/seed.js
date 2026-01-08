const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/student-enroll-app', {
        });
        console.log('MongoDB Connected');

        // Check if admin exists
        let admin = await User.findOne({ email: 'admin@example.com' });
        if (admin) {
            console.log('Admin user already exists');
            process.exit();
        }

        // Create Admin
        admin = new User({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'password123',
            role: 'admin'
        });

        const salt = await bcrypt.genSalt(10);
        admin.password = await bcrypt.hash('password123', salt);

        await admin.save();
        console.log('Admin user created: admin@example.com / password123');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedAdmin();
