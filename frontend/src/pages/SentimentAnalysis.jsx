import { useEffect, useState } from 'react';
import { SmilePlus, Sun, Moon, CloudSun, Lightbulb } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';
import { fetchSentiment, fetchSentimentDistribution, fetchSentimentLighting } from '../api';

const EMOTION_COLORS = {
    interested: '#10b981',
    neutral: '#3b82f6',
    confused: '#f59e0b',
    dissatisfied: '#ef4444'
};

const EMOTION_ICONS = {
    interested: '😊',
    neutral: '😐',
    confused: '🤔',
    dissatisfied: '😞'
};

export default function SentimentAnalysis() {
    const [sentimentByZone, setSentimentByZone] = useState([]);
    const [distribution, setDistribution] = useState([]);
    const [lighting, setLighting] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [szRes, distRes, lightRes] = await Promise.all([
                    fetchSentiment(),
                    fetchSentimentDistribution(),
                    fetchSentimentLighting()
                ]);
                setSentimentByZone(szRes.data);
                setDistribution(distRes.data);
                setLighting(lightRes.data);
            } catch (e) { console.error(e); }
            setLoading(false);
        };
        load();
        const interval = setInterval(load, 20000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div></div>;
    }

    const distData = distribution.map(d => ({
        emotion: d._id?.charAt(0).toUpperCase() + d._id?.slice(1),
        count: d.count,
        confidence: Math.round(d.avg_confidence),
        fill: EMOTION_COLORS[d._id] || '#6b7280'
    }));

    // Radar data per zone
    const radarZones = sentimentByZone.slice(0, 6).map(s => ({
        zone: s._id?.replace(' Tiles', ''),
        Interested: s.interested || 0,
        Neutral: s.neutral || 0,
        Confused: s.confused || 0,
        Dissatisfied: s.dissatisfied || 0,
    }));

    // Lighting robustness data
    const lightingGrouped = {};
    lighting.forEach(l => {
        const key = l._id.lighting;
        if (!lightingGrouped[key]) lightingGrouped[key] = { condition: key, total: 0, avg_conf: 0, count: 0 };
        lightingGrouped[key].total += l.count;
        lightingGrouped[key].avg_conf += l.avg_confidence * l.count;
        lightingGrouped[key].count += l.count;
    });
    const lightingData = Object.values(lightingGrouped).map(l => ({
        condition: l.condition?.charAt(0).toUpperCase() + l.condition?.slice(1),
        detections: l.total,
        avgConfidence: Math.round(l.avg_conf / (l.count || 1))
    }));

    return (
        <div className="space-y-6 max-w-[1400px]">
            <div>
                <h2 className="text-xl font-bold text-gray-800">Customer Sentiment Analysis</h2>
                <p className="text-sm text-gray-500 mt-0.5">AI-powered facial emotion recognition with lighting-robust preprocessing</p>
            </div>

            {/* Emotion Distribution Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {distData.map((d, i) => {
                    const total = distData.reduce((a, b) => a + b.count, 0);
                    const pct = total > 0 ? Math.round((d.count / total) * 100) : 0;
                    return (
                        <div key={i} className="card p-4 animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-2xl">{EMOTION_ICONS[d.emotion.toLowerCase()] || '😐'}</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ backgroundColor: d.fill + '20', color: d.fill }}>
                                    {pct}%
                                </span>
                            </div>
                            <p className="text-sm font-semibold text-gray-700">{d.emotion}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{d.count}</p>
                            <p className="text-[11px] text-gray-400 mt-1">Avg confidence: {d.confidence}%</p>
                            <div className="mt-2 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: d.fill }} />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Preprocessing Pipeline Card */}
            <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <h3 className="text-sm font-semibold text-gray-700">Lighting-Robust Preprocessing Pipeline</h3>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                    {[
                        { step: 'Camera Frame', icon: '📷', color: 'bg-gray-100 text-gray-700' },
                        { step: '→', color: 'text-gray-300' },
                        { step: 'Brightness Normalization', icon: '☀️', color: 'bg-amber-50 text-amber-700' },
                        { step: '→', color: 'text-gray-300' },
                        { step: 'Contrast Enhancement (CLAHE)', icon: '🔍', color: 'bg-blue-50 text-blue-700' },
                        { step: '→', color: 'text-gray-300' },
                        { step: 'Face Alignment', icon: '👤', color: 'bg-violet-50 text-violet-700' },
                        { step: '→', color: 'text-gray-300' },
                        { step: 'Emotion Classification', icon: '🧠', color: 'bg-green-50 text-green-700' },
                    ].map((s, i) => (
                        s.step === '→' ?
                            <span key={i} className="text-xl text-gray-300 font-light">→</span> :
                            <div key={i} className={`px-3 py-2 rounded-lg text-xs font-medium ${s.color} flex items-center gap-1.5`}>
                                <span>{s.icon}</span> {s.step}
                            </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Distribution Bar Chart */}
                <div className="card p-5">
                    <h3 className="text-sm font-semibold text-gray-700 mb-4">Overall Emotion Distribution</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={distData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="emotion" tick={{ fontSize: 11, fill: '#64748b' }} />
                            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                            <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                            <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Detections">
                                {distData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Radar Chart — Zone Sentiment */}
                <div className="card p-5">
                    <h3 className="text-sm font-semibold text-gray-700 mb-4">Zone Sentiment Radar</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <RadarChart data={radarZones}>
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis dataKey="zone" tick={{ fontSize: 10, fill: '#64748b' }} />
                            <PolarRadiusAxis tick={{ fontSize: 9, fill: '#94a3b8' }} />
                            <Radar name="Interested" dataKey="Interested" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                            <Radar name="Confused" dataKey="Confused" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
                            <Legend wrapperStyle={{ fontSize: '11px' }} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Lighting Robustness */}
            <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                    <Sun className="w-4 h-4 text-amber-500" />
                    <h3 className="text-sm font-semibold text-gray-700">Lighting Condition Robustness</h3>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    {lightingData.map((l, i) => {
                        const Icon = l.condition === 'Good' ? Sun : l.condition === 'Low' ? Moon : CloudSun;
                        const color = l.condition === 'Good' ? 'text-green-500 bg-green-50' : l.condition === 'Low' ? 'text-indigo-500 bg-indigo-50' : 'text-amber-500 bg-amber-50';
                        return (
                            <div key={i} className="p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
                                        <Icon className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-700">{l.condition} Lighting</p>
                                        <p className="text-[10px] text-gray-400">{l.detections} detections</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between mt-2">
                                    <span className="text-xs text-gray-500">Avg Confidence</span>
                                    <span className={`text-sm font-bold ${l.avgConfidence > 75 ? 'text-green-600' : l.avgConfidence > 60 ? 'text-amber-600' : 'text-red-500'}`}>
                                        {l.avgConfidence}%
                                    </span>
                                </div>
                                <div className="mt-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                    <div className="h-full rounded-full bg-gradient-to-r from-blue-400 to-green-400 transition-all" style={{ width: `${l.avgConfidence}%` }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Zone Sentiment Table */}
            <div className="card p-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Sentiment by Zone</h3>
                <table className="w-full text-xs">
                    <thead>
                        <tr className="border-b border-gray-100">
                            <th className="text-left py-2 px-3 text-gray-500 font-medium">Zone</th>
                            <th className="text-center py-2 px-3 text-gray-500 font-medium">😊 Interested</th>
                            <th className="text-center py-2 px-3 text-gray-500 font-medium">😐 Neutral</th>
                            <th className="text-center py-2 px-3 text-gray-500 font-medium">🤔 Confused</th>
                            <th className="text-center py-2 px-3 text-gray-500 font-medium">😞 Dissatisfied</th>
                            <th className="text-center py-2 px-3 text-gray-500 font-medium">Avg Confidence</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sentimentByZone.map((s, i) => (
                            <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                                <td className="py-2 px-3 font-medium text-gray-800">{s._id}</td>
                                <td className="text-center py-2 px-3 text-green-600 font-medium">{s.interested || 0}</td>
                                <td className="text-center py-2 px-3 text-blue-600 font-medium">{s.neutral || 0}</td>
                                <td className="text-center py-2 px-3 text-amber-600 font-medium">{s.confused || 0}</td>
                                <td className="text-center py-2 px-3 text-red-500 font-medium">{s.dissatisfied || 0}</td>
                                <td className="text-center py-2 px-3 text-gray-600">{Math.round(s.avg_confidence || 0)}%</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
