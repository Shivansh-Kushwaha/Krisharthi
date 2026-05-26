const ExpertQuery = require('../models/ExpertQuery');

// Ask a new expert query
exports.askExpert = async (req, res) => {
    try {
        const { question, aiAnswer, conversationId } = req.body;
        const userId = req.user.id; // from auth middleware

        const newQuery = new ExpertQuery({
            user_id: userId,
            question,
            ai_answer: aiAnswer,
            conversation_id: conversationId,
            status: 'pending'
        });

        await newQuery.save();

        res.status(201).json({
            success: true,
            data: newQuery
        });
    } catch (error) {
        console.error('Error in askExpert:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// Get my expert queries
exports.getMyExpertQueries = async (req, res) => {
    try {
        const userId = req.user.id;

        const queries = await ExpertQuery.find({ user_id: userId })
            .sort({ created_at: -1 });

        res.status(200).json({
            success: true,
            data: queries
        });
    } catch (error) {
        console.error('Error in getMyExpertQueries:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// Count my pending queries
exports.countMyPending = async (req, res) => {
    try {
        const userId = req.user.id;

        const count = await ExpertQuery.countDocuments({ user_id: userId, status: 'pending' });

        res.status(200).json({
            success: true,
            data: count
        });
    } catch (error) {
        console.error('Error in countMyPending:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// List all expert queries (for admin/expert)
exports.listAllExpertQueries = async (req, res) => {
    try {
        const { status } = req.query;
        let filter = {};
        if (status) {
            filter.status = status;
        }

        const queries = await ExpertQuery.find(filter)
            .sort({ created_at: -1 });

        res.status(200).json({
            success: true,
            data: queries
        });
    } catch (error) {
        console.error('Error in listAllExpertQueries:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// Answer an expert query (for admin/expert)
exports.answerExpertQuery = async (req, res) => {
    try {
        const { id } = req.params;
        const { answer } = req.body;
        const userId = req.user.id;

        const query = await ExpertQuery.findByIdAndUpdate(
            id,
            {
                expert_answer: answer,
                status: 'answered',
                answered_by: userId,
                answered_at: new Date()
            },
            { new: true }
        );

        if (!query) {
            return res.status(404).json({ success: false, message: 'Query not found' });
        }

        res.status(200).json({
            success: true,
            data: query
        });
    } catch (error) {
        console.error('Error in answerExpertQuery:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};
