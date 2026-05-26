const User = require('../models/User');
const Profile = require('../models/Profile');
const AlertPreference = require('../models/AlertPreference');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};


const registerUser = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ success: false, error: 'User already exists' });
        }

        // Create user
        const user = await User.create({
            email,
            password,
            role: role || 'farmer'
        });

        // Initialize empty profile and alert preferences
        await Profile.create({ user: user._id });
        await AlertPreference.create({ user: user._id });

        res.status(201).json({
            success: true,
            data: {
                _id: user._id,
                email: user.email,
                role: user.role,
                token: generateToken(user._id)
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};


const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check for user email
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        res.json({
            success: true,
            data: {
                _id: user._id,
                email: user.email,
                role: user.role,
                token: generateToken(user._id)
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};


const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        res.json({ success: true, data: user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};


const forgotPassword = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) {
            return res.status(404).json({ success: false, error: 'There is no user with that email' });
        }

        const resetToken = crypto.randomBytes(20).toString('hex');

        user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
        await user.save({ validateBeforeSave: false });

        // Generate reset URL (Using frontend URL)
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:8080';
        const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;

        console.log(`Reset Password URL: ${resetUrl}`);

        try {
            // Attempt to send email
            if (process.env.SMTP_USER && process.env.SMTP_PASS) {
                const transporter = nodemailer.createTransport({
                    service: 'gmail',
                    auth: {
                        user: process.env.SMTP_USER,
                        pass: process.env.SMTP_PASS
                    }
                });

                await transporter.sendMail({
                    from: `"Krisharthi Platform" <${process.env.SMTP_USER}>`,
                    to: user.email,
                    subject: 'Password Reset Token',
                    html: `
                        <h3>Password Reset Request</h3>
                        <p>You requested a password reset. Click the link below to set a new password:</p>
                        <a href="${resetUrl}" style="display:inline-block;padding:10px 20px;background:#16a34a;color:white;text-decoration:none;border-radius:5px;">Reset Password</a>
                        <br><br>
                        <p>If you did not request this, please ignore this email.</p>
                    `
                });
            } else {
                console.warn("SMTP_USER and SMTP_PASS not set in .env. Email not actually sent. Use the link printed above.");
            }

            res.status(200).json({ success: true, data: 'Email sent' });
        } catch (err) {
            console.error("Email send failed:", err);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });
            return res.status(500).json({ success: false, error: 'Email could not be sent' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        const resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');

        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid or expired token' });
        }

        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        res.status(200).json({
            success: true,
            data: {
                token: generateToken(user._id)
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Authenticate with Google
// @route   POST /api/auth/google
// @access  Public
const googleSignIn = async (req, res) => {
    try {
        const { token } = req.body;
        
        // Verify Google token
        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        
        const payload = ticket.getPayload();
        const { email, name, picture } = payload;
        
        // Check if user exists
        let user = await User.findOne({ email });
        let isNewUser = false;
        
        if (!user) {
            isNewUser = true;
            // Create user with random password since they use Google Auth
            const randomPassword = crypto.randomBytes(16).toString('hex');
            user = await User.create({
                email,
                password: randomPassword,
                role: 'farmer'
            });

            // Initialize empty profile and alert preferences, pre-filling name and avatar
            await Profile.create({ 
                user: user._id,
                name: name,
                avatar_url: picture
            });
            await AlertPreference.create({ user: user._id });
        }

        res.json({
            success: true,
            data: {
                _id: user._id,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
                isNewUser
            }
        });
    } catch (error) {
        console.error("Google Auth Error:", error);
        res.status(500).json({ success: false, error: 'Google Authentication Failed' });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getMe,
    forgotPassword,
    resetPassword,
    googleSignIn
};
