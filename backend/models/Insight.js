const mongoose = require('mongoose');

const insightSchema = new mongoose.Schema({
    type: { type: String, enum: ['trend', 'alert', 'recommendation', 'anomaly'], required: true },
    category: { type: String, default: 'general' },
    message: { type: String, required: true },
    severity: { type: String, enum: ['info', 'warning', 'critical'], default: 'info' },
    zone_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone', default: null },
    zone_name: { type: String, default: null },
    metric_value: { type: Number, default: null },
    timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Insight', insightSchema);
