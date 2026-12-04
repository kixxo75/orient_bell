const router = require('express').Router();
const DwellTime = require('../models/DwellTime');

// GET dwell time analytics per zone
router.get('/', async (req, res) => {
    try {
        const stats = await DwellTime.aggregate([
            {
                $group: {
                    _id: '$zone_name',
                    total_records: { $sum: 1 },
                    valid_visits: { $sum: { $cond: ['$is_valid', 1, 0] } },
                    passby_traffic: { $sum: { $cond: ['$is_passby', 1, 0] } },
                    avg_duration: { $avg: { $cond: ['$is_valid', '$duration', null] } },
                    max_duration: { $max: '$duration' },
                    min_valid_duration: { $min: { $cond: ['$is_valid', '$duration', null] } }
                }
            },
            { $sort: { valid_visits: -1 } }
        ]);

        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET dwell time for specific visitor
router.get('/visitor/:visitorId', async (req, res) => {
    try {
        const records = await DwellTime.find({ visitor_id: req.params.visitorId }).sort({ timestamp: -1 });
        res.json(records);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET noise filtering stats
router.get('/noise-stats', async (req, res) => {
    try {
        const stats = await DwellTime.aggregate([
            {
                $group: {
                    _id: '$zone_name',
                    valid_visits: { $sum: { $cond: ['$is_valid', 1, 0] } },
                    passby_traffic: { $sum: { $cond: ['$is_passby', 1, 0] } },
                    avg_valid_dwell: { $avg: { $cond: ['$is_valid', '$duration', null] } }
                }
            },
            { $sort: { valid_visits: -1 } }
        ]);
        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
