const mongoose = require('mongoose');

const FarmerQuerySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    query_text: {
        type: String,
        required: true
    },
    query_type: {
        type: String
    },
    image_url: {
        type: String
    },
    language: {
        type: String,
        default: 'en'
    },
    conversation_id: {
        type: String
    },
    response: {
        type: String
    },
    status: {
        type: String,
        enum: ['pending', 'answered', 'in_progress'],
        default: 'pending'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('FarmerQuery', FarmerQuerySchema);
