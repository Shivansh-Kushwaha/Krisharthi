require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Profile = require('./models/Profile');
const AlertPreference = require('./models/AlertPreference');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/krisharthi');

async function seed() {
    try {
        const email = 'admin@krisharthi.com';
        const password = 'adminpassword123';

        let user = await User.findOne({ email });
        if (!user) {
            user = await User.create({ email, password, role: 'super_admin' });
            await Profile.create({ user: user._id });
            await AlertPreference.create({ user: user._id });
            console.log("Super admin created: admin@krisharthi.com / adminpassword123");
        } else {
            user.role = 'super_admin';
            user.password = password; // this will trigger the pre-save hash in the model
            await user.save();
            console.log("Super admin updated: admin@krisharthi.com / adminpassword123");
        }
    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

seed();
