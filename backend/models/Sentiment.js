const mongoose = require('mongoose');

const sentimentSchema = new mongoose.Schema({
    visitor_id: { type: String, required: true },
    zone_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },
    zone_name: { type: String },
    emotion: { type: String, enum: ['interested', 'neutral', 'confused', 'dissatisfied'], required: true },
    confidence: { type: Number, min: 0, max: 100, required: true },
    lighting_condition: { type: String, enum: ['good', 'moderate', 'low'], default: 'good' },
    preprocessing_applied: { type: Boolean, default: true },
    timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Sentiment', sentimentSchema);
