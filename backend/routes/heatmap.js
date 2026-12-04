const router = require('express').Router();
const DwellTime = require('../models/DwellTime');
const Zone = require('../models/Zone');

// GET heatmap data
router.get('/', async (req, res) => {
    try {
        const zones = await Zone.find({});
        const dwellStats = await DwellTime.aggregate([
            { $match: { is_valid: true } },
            {
                $group: {
                    _id: '$zone_name',
                    total_dwell: { $sum: '$duration' },
                    visit_count: { $sum: 1 },
                    avg_dwell: { $avg: '$duration' }
                }
            }
        ]);

        const maxDwell = Math.max(...dwellStats.map(s => s.total_dwell), 1);

        const heatmapData = zones.map(zone => {
            const stats = dwellStats.find(s => s._id === zone.name) || { total_dwell: 0, visit_count: 0, avg_dwell: 0 };
            const intensity = stats.total_dwell / maxDwell;

            return {
                zone_name: zone.name,
                category: zone.category,
                coordinates: zone.coordinates,
                color: zone.color,
                intensity: Math.round(intensity * 100) / 100,
                total_dwell_time: Math.round(stats.total_dwell),
                visit_count: stats.visit_count,
                avg_dwell_time: Math.round(stats.avg_dwell || 0),
                tile_size: zone.tile_size
            };
        });

        res.json(heatmapData);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
