const router = require('express').Router();
const Analytics = require('../models/Analytics');
const Visitor = require('../models/Visitor');
const DwellTime = require('../models/DwellTime');
const Sentiment = require('../models/Sentiment');
const Zone = require('../models/Zone');

// GET dashboard overview
router.get('/overview', async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const totalFootfall = await Visitor.countDocuments({ entry_time: { $gte: today } });
        const staffCount = await Visitor.countDocuments({ entry_time: { $gte: today }, is_staff: true });
        const customerCount = totalFootfall - staffCount;
        const activeNow = await Visitor.countDocuments({ status: 'active', is_staff: false });

        const dwellAgg = await DwellTime.aggregate([
            { $match: { timestamp: { $gte: today }, is_valid: true } },
            { $group: { _id: null, avg: { $avg: '$duration' } } }
        ]);

        const analytics = await Analytics.findOne({ date: today });

        res.json({
            total_footfall: totalFootfall,
            staff_detected: staffCount,
            customers: customerCount,
            active_now: activeNow,
            avg_dwell_time: Math.round(dwellAgg[0]?.avg || 0),
            peak_hours: analytics?.peak_hours || [],
            hourly_footfall: analytics?.hourly_footfall || [],
            zone_stats: analytics?.zone_stats || []
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET tile size preference analysis
router.get('/tile-preference', async (req, res) => {
    try {
        const zones = await Zone.find({});
        const smallZones = zones.filter(z => z.tile_size === 'small').map(z => z.name);
        const largeZones = zones.filter(z => z.tile_size === 'large').map(z => z.name);

        const smallStats = await DwellTime.aggregate([
            { $match: { zone_name: { $in: smallZones }, is_valid: true } },
            {
                $group: {
                    _id: null,
                    total_visits: { $sum: 1 },
                    avg_dwell: { $avg: '$duration' },
                    total_dwell: { $sum: '$duration' }
                }
            }
        ]);

        const largeStats = await DwellTime.aggregate([
            { $match: { zone_name: { $in: largeZones }, is_valid: true } },
            {
                $group: {
                    _id: null,
                    total_visits: { $sum: 1 },
                    avg_dwell: { $avg: '$duration' },
                    total_dwell: { $sum: '$duration' }
                }
            }
        ]);

        const perZone = await DwellTime.aggregate([
            { $match: { is_valid: true } },
            {
                $group: {
                    _id: '$zone_name',
                    visits: { $sum: 1 },
                    avg_dwell: { $avg: '$duration' }
                }
            },
            { $sort: { visits: -1 } }
        ]);

        const zonesWithSize = perZone.map(z => {
            const zone = zones.find(zn => zn.name === z._id);
            return { ...z, tile_size: zone?.tile_size || 'mixed' };
        });

        res.json({
            small_tiles: {
                zones: smallZones,
                total_visits: smallStats[0]?.total_visits || 0,
                avg_dwell: Math.round(smallStats[0]?.avg_dwell || 0),
                total_dwell: smallStats[0]?.total_dwell || 0
            },
            large_tiles: {
                zones: largeZones,
                total_visits: largeStats[0]?.total_visits || 0,
                avg_dwell: Math.round(largeStats[0]?.avg_dwell || 0),
                total_dwell: largeStats[0]?.total_dwell || 0
            },
            per_zone: zonesWithSize
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET conversion analysis (simulated)
router.get('/conversion', async (req, res) => {
    try {
        const zoneData = await DwellTime.aggregate([
            { $match: { is_valid: true } },
            {
                $group: {
                    _id: '$zone_name',
                    visits: { $sum: 1 },
                    avg_dwell: { $avg: '$duration' }
                }
            },
            { $sort: { avg_dwell: -1 } }
        ]);

        const conversion = zoneData.map(z => {
            const conversionRate = Math.min(95, Math.max(15, (z.avg_dwell / 120) * 100 * (0.8 + Math.random() * 0.4)));
            return {
                zone: z._id,
                visits: z.visits,
                avg_dwell: Math.round(z.avg_dwell),
                conversion_rate: Math.round(conversionRate * 10) / 10,
                engagement_score: Math.round((z.avg_dwell / 120) * 100)
            };
        });

        res.json(conversion);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
