const router = require('express').Router();
const Zone = require('../models/Zone');
const DwellTime = require('../models/DwellTime');

// GET all zones
router.get('/', async (req, res) => {
    try {
        const zones = await Zone.find({});
        res.json(zones);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET zone popularity ranking
router.get('/popularity', async (req, res) => {
    try {
        const zones = await Zone.find({}).sort({ total_visits: -1 });

        const popularity = await DwellTime.aggregate([
            { $match: { is_valid: true } },
            {
                $group: {
                    _id: '$zone_name',
                    total_visits: { $sum: 1 },
                    avg_dwell_time: { $avg: '$duration' },
                    total_dwell_time: { $sum: '$duration' },
                    passby_count: { $sum: { $cond: ['$is_passby', 1, 0] } }
                }
            },
            { $sort: { total_visits: -1 } }
        ]);

        res.json(popularity);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET zone by ID
router.get('/:id', async (req, res) => {
    try {
        const zone = await Zone.findById(req.params.id);
        if (!zone) return res.status(404).json({ error: 'Zone not found' });
        res.json(zone);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
