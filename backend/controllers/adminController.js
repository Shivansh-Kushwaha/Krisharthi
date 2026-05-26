const ExpertInvite = require('../models/ExpertInvite');
const User = require('../models/User');
const FarmerQuery = require('../models/FarmerQuery');
const ExpertQuery = require('../models/ExpertQuery');
const Scheme = require('../models/Scheme');
const crypto = require('crypto');

exports.createExpertInvite = async (req, res) => {
    try {
        const { email } = req.body;
        const invited_by = req.user.id;

        const token = crypto.randomBytes(20).toString('hex');
        const expires_at = new Date();
        expires_at.setDate(expires_at.getDate() + 7); // 7 days expiration

        const invite = new ExpertInvite({
            email,
            invited_by,
            token,
            expires_at
        });

        await invite.save();

        res.status(201).json({ success: true, data: invite });
    } catch (error) {
        console.error('Error creating expert invite:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.listInvites = async (req, res) => {
    try {
        const invites = await ExpertInvite.find().sort({ created_at: -1 });
        res.status(200).json({ success: true, data: invites });
    } catch (error) {
        console.error('Error listing invites:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.redeemInvite = async (req, res) => {
    try {
        const { token } = req.body;
        const user_id = req.user.id;

        const invite = await ExpertInvite.findOne({ token });

        if (!invite) {
            return res.status(400).json({ success: false, message: 'Invalid invite token.' });
        }
        if (invite.used_at) {
            return res.status(400).json({ success: false, message: 'This invite has already been used.' });
        }
        if (invite.expires_at < new Date()) {
            return res.status(400).json({ success: false, message: 'This invite has expired.' });
        }

        invite.used_by = user_id;
        invite.used_at = new Date();
        await invite.save();

        // Optionally, update the user role to 'expert' automatically
        await User.findByIdAndUpdate(user_id, { role: 'expert' });

        res.status(200).json({ success: true, data: invite });
    } catch (error) {
        console.error('Error redeeming invite:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.getPlatformStats = async (req, res) => {
    try {
        const totalFarmers = await User.countDocuments({ role: 'farmer' });
        const totalQueries = await FarmerQuery.countDocuments();
        const totalExpertQueries = await ExpertQuery.countDocuments();
        const pendingExpertQueries = await ExpertQuery.countDocuments({ status: 'pending' });
        const totalSchemes = await Scheme.countDocuments();

        res.status(200).json({
            success: true,
            data: {
                totalFarmers,
                totalQueries,
                totalExpertQueries,
                pendingExpertQueries,
                totalSchemes
            }
        });
    } catch (error) {
        console.error('Error getting platform stats:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.grantExpertRoleById = async (req, res) => {
    try {
        const { userId } = req.body;

        const user = await User.findByIdAndUpdate(userId, { role: 'expert' }, { new: true });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.status(200).json({ success: true, data: user });
    } catch (error) {
        console.error('Error granting expert role:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.revokeExpertRoleById = async (req, res) => {
    try {
        const { userId } = req.body;

        const user = await User.findByIdAndUpdate(userId, { role: 'farmer' }, { new: true });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.status(200).json({ success: true, data: user });
    } catch (error) {
        console.error('Error revoking expert role:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.listExperts = async (req, res) => {
    try {
        const experts = await User.find({ role: 'expert' }).select('_id email createdAt role');
        
        const formattedExperts = experts.map(exp => ({
            user_id: exp._id,
            email: exp.email,
            created_at: exp.createdAt
        }));

        res.status(200).json({ success: true, data: formattedExperts });
    } catch (error) {
        console.error('Error listing experts:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};
