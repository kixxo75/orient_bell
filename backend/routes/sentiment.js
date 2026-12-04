const router = require('express').Router();
const Sentiment = require('../models/Sentiment');

// GET sentiment overview by zone
router.get('/', async (req, res) => {
    try {
        const stats = await Sentiment.aggregate([
            {
                $group: {
                    _id: '$zone_name',
                    total: { $sum: 1 },
                    avg_confidence: { $avg: '$confidence' },
                    interested: { $sum: { $cond: [{ $eq: ['$emotion', 'interested'] }, 1, 0] } },
                    neutral: { $sum: { $cond: [{ $eq: ['$emotion', 'neutral'] }, 1, 0] } },
                    confused: { $sum: { $cond: [{ $eq: ['$emotion', 'confused'] }, 1, 0] } },
                    dissatisfied: { $sum: { $cond: [{ $eq: ['$emotion', 'dissatisfied'] }, 1, 0] } }
                }
            },
            { $sort: { total: -1 } }
        ]);

        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET overall emotion distribution
router.get('/distribution', async (req, res) => {
    try {
        const dist = await Sentiment.aggregate([
            {
                $group: {
                    _id: '$emotion',
                    count: { $sum: 1 },
                    avg_confidence: { $avg: '$confidence' }
                }
            },
            { $sort: { count: -1 } }
        ]);
        res.json(dist);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET lighting condition breakdown
router.get('/lighting', async (req, res) => {
    try {
        const stats = await Sentiment.aggregate([
            {
                $group: {
                    _id: { lighting: '$lighting_condition', emotion: '$emotion' },
                    count: { $sum: 1 },
                    avg_confidence: { $avg: '$confidence' }
                }
            },
            { $sort: { '_id.lighting': 1 } }
        ]);
        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET sentiment trend (last N records)
router.get('/trend', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const records = await Sentiment.find({})
            .sort({ timestamp: -1 })
            .limit(limit);
        res.json(records);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
