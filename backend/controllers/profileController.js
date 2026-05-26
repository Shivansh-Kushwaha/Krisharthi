const Profile = require('../models/Profile');
const FarmerQuery = require('../models/FarmerQuery');

// @desc    Get user profile
// @route   GET /api/profile
// @access  Private
const getProfile = async (req, res) => {
    try {
        const profile = await Profile.findOne({ user: req.user.id });
        if (!profile) {
            return res.status(404).json({ success: false, error: 'Profile not found' });
        }
        res.json({ success: true, data: profile });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        let profile = await Profile.findOne({ user: req.user.id });

        if (!profile) {
            return res.status(404).json({ success: false, error: 'Profile not found' });
        }

        profile = await Profile.findOneAndUpdate(
            { user: req.user.id },
            { $set: req.body },
            { new: true, runValidators: true }
        );

        res.json({ success: true, data: profile });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

const getActivityStats = async (req, res) => {
    try {
        const queriesAsked = await FarmerQuery.countDocuments({ user: req.user.id });
        res.json({
            success: true,
            data: {
                questionsAsked: queriesAsked,
                schemesApplied: 0,
                alertsReceived: 0
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    getActivityStats
};
