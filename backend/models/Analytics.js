const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
    date: { type: Date, required: true },
    total_footfall: { type: Number, default: 0 },
    unique_visitors: { type: Number, default: 0 },
    staff_count: { type: Number, default: 0 },
    customer_count: { type: Number, default: 0 },
    peak_hours: [{ hour: Number, count: Number }],
    avg_dwell_time: { type: Number, default: 0 },
    zone_stats: [{
        zone_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },
        zone_name: String,
        visits: Number,
        avg_dwell: Number,
        sentiment_score: Number
    }],
    hourly_footfall: [{ hour: Number, count: Number }]
}, { timestamps: true });

module.exports = mongoose.model('Analytics', analyticsSchema);
