const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    name: {
        type: String,
        trim: true
    },
    phone: {
        type: String,
        trim: true
    },
    avatar_url: {
        type: String
    },
    farm_size: {
        type: Number // in acres or hectares
    },
    crop_types: {
        type: [String] // Array of crop names
    },
    village: {
        type: String
    },
    block: {
        type: String
    },
    district: {
        type: String
    },
    language: {
        type: String,
        default: 'en'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Profile', ProfileSchema);
