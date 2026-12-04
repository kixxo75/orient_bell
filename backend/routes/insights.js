const router = require('express').Router();
const Insight = require('../models/Insight');

// GET all insights
router.get('/', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const insights = await Insight.find({})
            .sort({ timestamp: -1 })
            .limit(limit);
        res.json(insights);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET insights by type
router.get('/type/:type', async (req, res) => {
    try {
        const insights = await Insight.find({ type: req.params.type })
            .sort({ timestamp: -1 })
            .limit(20);
        res.json(insights);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
