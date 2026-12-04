const Visitor = require('../models/Visitor');
const Zone = require('../models/Zone');
const DwellTime = require('../models/DwellTime');
const Sentiment = require('../models/Sentiment');
const Analytics = require('../models/Analytics');
const Insight = require('../models/Insight');

const EMOTIONS = ['interested', 'neutral', 'confused', 'dissatisfied'];
const EMOTION_WEIGHTS = [0.45, 0.30, 0.15, 0.10];
const LIGHTING_CONDITIONS = ['good', 'moderate', 'low'];
const INSIGHT_TEMPLATES = [
    { type: 'trend', tpl: (z, v) => `${z} attracts ${v}% more attention than average` },
    { type: 'trend', tpl: (z, v) => `Large format tiles preferred by ${v}% of visitors in ${z}` },
    { type: 'alert', tpl: (z, v) => `${z} engagement dropped ${v}% compared to yesterday` },
    { type: 'recommendation', tpl: (z, v) => `Consider repositioning displays in ${z} — dwell time is ${v}s below average` },
    { type: 'trend', tpl: (z, v) => `Peak visiting hours for ${z}: 11 AM to 1 PM` },
    { type: 'anomaly', tpl: (z, v) => `Unusual traffic spike detected in ${z} — ${v}% above normal` },
    { type: 'recommendation', tpl: (z, v) => `${z} shows high confusion sentiment (${v}%) — review display signage` },
    { type: 'trend', tpl: (z, v) => `Customer satisfaction in ${z} improved by ${v}% this week` }
];

let visitorCounter = 0;
let simulationInterval = null;
let zones = [];

function weightedRandom(items, weights) {
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < items.length; i++) {
        r -= weights[i];
        if (r <= 0) return items[i];
    }
    return items[items.length - 1];
}

function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function generateVisitor(io) {
    if (zones.length === 0) return;

    visitorCounter++;
    const isStaff = Math.random() < 0.06;
    const vid = `VIS-${String(visitorCounter).padStart(4, '0')}`;
    const now = new Date();

    let visitor;
    try {
        visitor = await Visitor.create({
            visitor_id: vid,
            entry_time: now,
            is_staff: isStaff,
            status: 'active',
            movement_path: []
        });
    } catch (err) {
        if (err.code === 11000) {
            // Duplicate key — skip this visitor and bump counter past the conflict
            const lastVisitor = await Visitor.findOne({}).sort({ visitor_id: -1 }).lean();
            if (lastVisitor && lastVisitor.visitor_id) {
                const num = parseInt(lastVisitor.visitor_id.replace('VIS-', ''), 10);
                if (!isNaN(num)) visitorCounter = num;
            }
            return;
        }
        throw err;
    }

    if (isStaff) {
        io.emit('visitor_update', {
            type: 'staff_detected',
            visitor_id: vid,
            timestamp: now
        });
        setTimeout(async () => {
            await Visitor.findOneAndUpdate(
                { visitor_id: vid },
                { status: 'exited', exit_time: new Date() }
            );
        }, randomBetween(60000, 300000));
        return;
    }

    io.emit('visitor_update', {
        type: 'new_visitor',
        visitor_id: vid,
        timestamp: now,
        is_staff: false
    });

    // Simulate visitor moving through zones
    const numZones = randomBetween(2, 5);
    const shuffled = [...zones].sort(() => Math.random() - 0.5);
    const visitedZones = shuffled.slice(0, numZones);
    let accumulated = 0;

    for (let i = 0; i < visitedZones.length; i++) {
        const zone = visitedZones[i];
        const dwellSeconds = randomBetween(2, 120);
        const isPassby = dwellSeconds < 3;
        const delay = accumulated * 1000;

        setTimeout(async () => {
            // Update visitor current zone
            await Visitor.findOneAndUpdate(
                { visitor_id: vid },
                {
                    current_zone: zone.name,
                    $push: {
                        movement_path: {
                            zone_id: zone._id,
                            zone_name: zone.name,
                            entered_at: new Date(),
                            exited_at: new Date(Date.now() + dwellSeconds * 1000)
                        }
                    }
                }
            );

            // Create dwell time record
            await DwellTime.create({
                visitor_id: vid,
                zone_id: zone._id,
                zone_name: zone.name,
                duration: dwellSeconds,
                is_valid: !isPassby,
                is_passby: isPassby
            });

            // Update zone stats
            await Zone.findByIdAndUpdate(zone._id, {
                $inc: { total_visits: 1 }
            });

            // Generate sentiment if valid dwell
            if (!isPassby) {
                const emotion = weightedRandom(EMOTIONS, EMOTION_WEIGHTS);
                const confidence = randomBetween(55, 98);
                const lighting = LIGHTING_CONDITIONS[randomBetween(0, 2)];

                await Sentiment.create({
                    visitor_id: vid,
                    zone_id: zone._id,
                    zone_name: zone.name,
                    emotion,
                    confidence,
                    lighting_condition: lighting,
                    preprocessing_applied: true
                });

                io.emit('sentiment_update', {
                    visitor_id: vid,
                    zone_name: zone.name,
                    emotion,
                    confidence,
                    lighting_condition: lighting
                });
            }

            io.emit('zone_activity', {
                visitor_id: vid,
                zone_name: zone.name,
                dwell_time: dwellSeconds,
                is_passby: isPassby
            });
        }, delay);

        accumulated += dwellSeconds;
    }

    // Visitor exits
    setTimeout(async () => {
        await Visitor.findOneAndUpdate(
            { visitor_id: vid },
            {
                status: 'exited',
                exit_time: new Date(),
                total_dwell_time: accumulated,
                current_zone: null
            }
        );
        io.emit('visitor_update', {
            type: 'visitor_exit',
            visitor_id: vid,
            total_dwell: accumulated,
            zones_visited: visitedZones.map(z => z.name)
        });
    }, (accumulated + 5) * 1000);
}

async function generateInsight(io) {
    if (zones.length === 0) return;
    const zone = zones[randomBetween(0, zones.length - 1)];
    const template = INSIGHT_TEMPLATES[randomBetween(0, INSIGHT_TEMPLATES.length - 1)];
    const value = randomBetween(10, 65);

    const insight = await Insight.create({
        type: template.type,
        category: zone.category,
        message: template.tpl(zone.name, value),
        severity: template.type === 'alert' ? 'warning' : 'info',
        zone_id: zone._id,
        zone_name: zone.name,
        metric_value: value
    });

    io.emit('new_insight', insight);
}

async function updateDailyAnalytics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalVisitors = await Visitor.countDocuments({ entry_time: { $gte: today } });
    const staffCount = await Visitor.countDocuments({ entry_time: { $gte: today }, is_staff: true });
    const customerCount = totalVisitors - staffCount;

    const dwellData = await DwellTime.aggregate([
        { $match: { timestamp: { $gte: today }, is_valid: true } },
        { $group: { _id: null, avg: { $avg: '$duration' } } }
    ]);

    const zoneStats = await DwellTime.aggregate([
        { $match: { timestamp: { $gte: today }, is_valid: true } },
        {
            $group: {
                _id: '$zone_name',
                visits: { $sum: 1 },
                avg_dwell: { $avg: '$duration' }
            }
        }
    ]);

    // Hourly footfall
    const hourlyData = [];
    for (let h = 9; h <= 21; h++) {
        const count = randomBetween(
            Math.max(1, customerCount > 0 ? Math.floor(customerCount / 13) - 2 : 1),
            Math.max(3, Math.floor(customerCount / 13) + 5)
        );
        hourlyData.push({ hour: h, count });
    }

    const peakHours = [...hourlyData].sort((a, b) => b.count - a.count).slice(0, 3);

    await Analytics.findOneAndUpdate(
        { date: today },
        {
            total_footfall: totalVisitors,
            unique_visitors: customerCount,
            staff_count: staffCount,
            customer_count: customerCount,
            avg_dwell_time: dwellData[0]?.avg || 0,
            zone_stats: zoneStats.map(z => ({
                zone_name: z._id,
                visits: z.visits,
                avg_dwell: Math.round(z.avg_dwell)
            })),
            peak_hours: peakHours,
            hourly_footfall: hourlyData
        },
        { upsert: true, new: true }
    );
}

async function cleanupOldData() {
    try {
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

        const visitors = await Visitor.deleteMany({ createdAt: { $lt: oneHourAgo } });
        const dwells = await DwellTime.deleteMany({ timestamp: { $lt: oneHourAgo } });
        const sentiments = await Sentiment.deleteMany({ timestamp: { $lt: oneHourAgo } });
        const insights = await Insight.deleteMany({ createdAt: { $lt: oneHourAgo } });
        const analytics = await Analytics.deleteMany({ date: { $lt: oneHourAgo } });

        const total = visitors.deletedCount + dwells.deletedCount + sentiments.deletedCount + insights.deletedCount + analytics.deletedCount;
        if (total > 0) {
            console.log(`🧹 Cleanup: removed ${total} old records (visitors: ${visitors.deletedCount}, dwells: ${dwells.deletedCount}, sentiments: ${sentiments.deletedCount}, insights: ${insights.deletedCount}, analytics: ${analytics.deletedCount})`);
        }

        // Reset visitor counter to avoid ever-growing IDs
        const lastVisitor = await Visitor.findOne({}).sort({ visitor_id: -1 }).lean();
        if (lastVisitor && lastVisitor.visitor_id) {
            const num = parseInt(lastVisitor.visitor_id.replace('VIS-', ''), 10);
            if (!isNaN(num)) visitorCounter = num;
        } else {
            visitorCounter = 0;
        }
    } catch (err) {
        console.error('Cleanup error:', err.message);
    }
}

async function start(io) {
    zones = await Zone.find({});

    // Initialize visitorCounter from the database to avoid duplicate key errors
    const lastVisitor = await Visitor.findOne({}).sort({ visitor_id: -1 }).lean();
    if (lastVisitor && lastVisitor.visitor_id) {
        const num = parseInt(lastVisitor.visitor_id.replace('VIS-', ''), 10);
        if (!isNaN(num)) {
            visitorCounter = num;
        }
    }
    console.log(`✅ Visitor counter initialized at ${visitorCounter}`);

    // Generate a new visitor every 4-8 seconds
    setInterval(() => generateVisitor(io), randomBetween(4000, 8000));

    // Generate insights every 30 seconds
    setInterval(() => generateInsight(io), 30000);

    // Update analytics every 15 seconds
    setInterval(() => updateDailyAnalytics(), 15000);

    // Cleanup old data every 5 minutes to keep DB under 512 MB
    setInterval(() => cleanupOldData(), 5 * 60 * 1000);
    // Run initial cleanup on startup
    cleanupOldData();
    console.log('✅ Auto-cleanup enabled (purges data older than 1 hour, runs every 5 min)');

    // Generate initial batch of visitors
    for (let i = 0; i < 15; i++) {
        setTimeout(() => generateVisitor(io), i * 1000);
    }

    // Generate initial insights
    for (let i = 0; i < 5; i++) {
        setTimeout(() => generateInsight(io), i * 2000);
    }

    // Initial analytics update
    setTimeout(() => updateDailyAnalytics(), 5000);
}

function stop() {
    if (simulationInterval) {
        clearInterval(simulationInterval);
        simulationInterval = null;
    }
}

module.exports = { start, stop };
