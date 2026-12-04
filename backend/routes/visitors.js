const router = require('express').Router();
const Visitor = require('../models/Visitor');

// GET all visitors (with pagination)
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const status = req.query.status;
        const query = status ? { status } : {};

        const visitors = await Visitor.find(query)
            .sort({ entry_time: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Visitor.countDocuments(query);

        res.json({ visitors, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET active visitors
router.get('/active', async (req, res) => {
    try {
        const active = await Visitor.find({ status: 'active' }).sort({ entry_time: -1 });
        res.json(active);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET staff vs customer breakdown
router.get('/breakdown', async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const total = await Visitor.countDocuments({ entry_time: { $gte: today } });
        const staff = await Visitor.countDocuments({ entry_time: { $gte: today }, is_staff: true });
        const customers = total - staff;
        const active = await Visitor.countDocuments({ status: 'active', is_staff: false });

        res.json({
            total_footfall: total,
            staff_detected: staff,
            customers,
            active_now: active
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET visitor by ID
router.get('/:visitorId', async (req, res) => {
    try {
        const visitor = await Visitor.findOne({ visitor_id: req.params.visitorId });
        if (!visitor) return res.status(404).json({ error: 'Visitor not found' });
        res.json(visitor);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
