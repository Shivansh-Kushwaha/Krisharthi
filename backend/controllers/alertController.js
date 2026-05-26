const AlertPreference = require('../models/AlertPreference');


const getAlertPreferences = async (req, res) => {
    try {
        const preferences = await AlertPreference.findOne({ user: req.user.id });
        if (!preferences) {
            return res.status(404).json({ success: false, error: 'Alert preferences not found' });
        }
        res.json({ success: true, data: preferences });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};


const updateAlertPreferences = async (req, res) => {
    try {
        let preferences = await AlertPreference.findOne({ user: req.user.id });

        if (!preferences) {
            return res.status(404).json({ success: false, error: 'Alert preferences not found' });
        }

        preferences = await AlertPreference.findOneAndUpdate(
            { user: req.user.id },
            { $set: req.body },
            { new: true, runValidators: true }
        );

        res.json({ success: true, data: preferences });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

module.exports = {
    getAlertPreferences,
    updateAlertPreferences
};
