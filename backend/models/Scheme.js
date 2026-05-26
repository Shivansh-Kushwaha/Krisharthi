const mongoose = require('mongoose');

const schemeSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    amount: { type: String, required: true },
    eligibility: { type: String, required: true },
    deadline: { type: String, required: true },
    status: { type: String, enum: ['active', 'closing_soon', 'closed'], default: 'active' },
    provider: { type: String, required: true },
    application_link: { type: String, default: null },
    youtube_link: { type: String, default: null }
}, {
    timestamps: true
});

module.exports = mongoose.model('Scheme', schemeSchema);
