const mongoose = require('mongoose');

const ExpertQuerySchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    conversation_id: {
        type: String,
        default: null
    },
    question: {
        type: String,
        required: true
    },
    ai_answer: {
        type: String,
        default: null
    },
    expert_answer: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['pending', 'answered'],
        default: 'pending'
    },
    answered_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    answered_at: {
        type: Date,
        default: null
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Ensure returning 'id' instead of '_id' and format dates to strings if necessary
ExpertQuerySchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        delete ret._id;
    }
});

module.exports = mongoose.model('ExpertQuery', ExpertQuerySchema);
