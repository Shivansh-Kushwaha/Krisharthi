const mongoose = require('mongoose');

const AlertPreferenceSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    pest_alerts: {
        type: Boolean,
        default: false
    },
    rainfall_alerts: {
        type: Boolean,
        default: false
    },
    temperature_alerts: {
        type: Boolean,
        default: false
    },
    waterlogging_alerts: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('AlertPreference', AlertPreferenceSchema);
