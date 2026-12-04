const router = require('express').Router();
const XLSX = require('xlsx');
const Visitor = require('../models/Visitor');
const DwellTime = require('../models/DwellTime');
const Sentiment = require('../models/Sentiment');
const Zone = require('../models/Zone');

// GET export analytics report as Excel
router.get('/export', async (req, res) => {
    try {
        const wb = XLSX.utils.book_new();

        // Sheet 1: Visitor Analytics
        const visitors = await Visitor.find({ is_staff: false }).sort({ entry_time: -1 }).limit(500).lean();
        const visitorData = visitors.map(v => ({
            'Visitor ID': v.visitor_id,
            'Entry Time': v.entry_time?.toISOString(),
            'Exit Time': v.exit_time?.toISOString() || 'Still Active',
            'Status': v.status,
            'Total Dwell Time (s)': v.total_dwell_time || 0,
            'Zones Visited': v.movement_path?.map(m => m.zone_name).join(', ') || ''
        }));
        const ws1 = XLSX.utils.json_to_sheet(visitorData);
        XLSX.utils.book_append_sheet(wb, ws1, 'Visitor Analytics');

        // Sheet 2: Zone Engagement
        const zoneStats = await DwellTime.aggregate([
            { $match: { is_valid: true } },
            {
                $group: {
                    _id: '$zone_name',
                    total_visits: { $sum: 1 },
                    avg_dwell_time: { $avg: '$duration' },
                    max_dwell_time: { $max: '$duration' },
                    total_dwell_time: { $sum: '$duration' }
                }
            },
            { $sort: { total_visits: -1 } }
        ]);
        const zoneData = zoneStats.map(z => ({
            'Zone': z._id,
            'Total Visits': z.total_visits,
            'Avg Dwell Time (s)': Math.round(z.avg_dwell_time),
            'Max Dwell Time (s)': z.max_dwell_time,
            'Total Dwell Time (s)': z.total_dwell_time
        }));
        const ws2 = XLSX.utils.json_to_sheet(zoneData);
        XLSX.utils.book_append_sheet(wb, ws2, 'Zone Engagement');

        // Sheet 3: Sentiment Scores
        const sentimentStats = await Sentiment.aggregate([
            {
                $group: {
                    _id: { zone: '$zone_name', emotion: '$emotion' },
                    count: { $sum: 1 },
                    avg_confidence: { $avg: '$confidence' }
                }
            },
            { $sort: { '_id.zone': 1, count: -1 } }
        ]);
        const sentimentData = sentimentStats.map(s => ({
            'Zone': s._id.zone,
            'Emotion': s._id.emotion,
            'Count': s.count,
            'Avg Confidence (%)': Math.round(s.avg_confidence)
        }));
        const ws3 = XLSX.utils.json_to_sheet(sentimentData);
        XLSX.utils.book_append_sheet(wb, ws3, 'Sentiment Scores');

        // Sheet 4: Tile Size Preferences
        const zones = await Zone.find({});
        const tilePrefData = [];
        for (const zone of zones) {
            const stats = await DwellTime.aggregate([
                { $match: { zone_name: zone.name, is_valid: true } },
                { $group: { _id: null, visits: { $sum: 1 }, avg_dwell: { $avg: '$duration' } } }
            ]);
            tilePrefData.push({
                'Zone': zone.name,
                'Tile Size': zone.tile_size,
                'Total Visits': stats[0]?.visits || 0,
                'Avg Dwell Time (s)': Math.round(stats[0]?.avg_dwell || 0)
            });
        }
        const ws4 = XLSX.utils.json_to_sheet(tilePrefData);
        XLSX.utils.book_append_sheet(wb, ws4, 'Tile Size Preferences');

        // Sheet 5: Noise Filtering Stats
        const noiseStats = await DwellTime.aggregate([
            {
                $group: {
                    _id: '$zone_name',
                    valid_visits: { $sum: { $cond: ['$is_valid', 1, 0] } },
                    passby_traffic: { $sum: { $cond: ['$is_passby', 1, 0] } }
                }
            }
        ]);
        const noiseData = noiseStats.map(n => ({
            'Zone': n._id,
            'Valid Visits': n.valid_visits,
            'Pass-by Traffic': n.passby_traffic,
            'Noise Ratio (%)': Math.round((n.passby_traffic / (n.valid_visits + n.passby_traffic)) * 100)
        }));
        const ws5 = XLSX.utils.json_to_sheet(noiseData);
        XLSX.utils.book_append_sheet(wb, ws5, 'Noise Filtering');

        const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=VisionSense_Report.xlsx');
        res.send(buffer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
