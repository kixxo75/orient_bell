const mongoose = require('mongoose');

const dwellTimeSchema = new mongoose.Schema({
    visitor_id: { type: String, required: true },
    zone_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },
    zone_name: { type: String },
    duration: { type: Number, required: true },
    is_valid: { type: Boolean, default: true },
    is_passby: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('DwellTime', dwellTimeSchema);
