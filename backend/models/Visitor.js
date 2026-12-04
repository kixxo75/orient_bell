const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema({
    visitor_id: { type: String, required: true, unique: true },
    entry_time: { type: Date, required: true },
    exit_time: { type: Date, default: null },
    movement_path: [{
        zone_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },
        zone_name: String,
        entered_at: Date,
        exited_at: Date
    }],
    is_staff: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'exited'], default: 'active' },
    total_dwell_time: { type: Number, default: 0 },
    current_zone: { type: String, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Visitor', visitorSchema);
