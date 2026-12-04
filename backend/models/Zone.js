const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, required: true },
    tile_size: { type: String, enum: ['small', 'large', 'mixed'], default: 'mixed' },
    coordinates: {
        x: Number,
        y: Number,
        width: Number,
        height: Number
    },
    color: { type: String, default: '#3B82F6' },
    total_visits: { type: Number, default: 0 },
    avg_dwell_time: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Zone', zoneSchema);
