import { useEffect, useState } from 'react';
import { BarChart3, Filter, Clock, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { fetchZonePopularity, fetchNoiseStats, fetchConversion } from '../api';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#ef4444'];

export default function SectionPopularity() {
    const [popularity, setPopularity] = useState([]);
    const [noiseStats, setNoiseStats] = useState([]);
    const [conversion, setConversion] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [popRes, noiseRes, convRes] = await Promise.all([
                    fetchZonePopularity(),
                    fetchNoiseStats(),
                    fetchConversion()
                ]);
                setPopularity(popRes.data);
                setNoiseStats(noiseRes.data);
                setConversion(convRes.data);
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

    const chartData = popularity.map((p, i) => ({
        zone: p._id?.replace(' Tiles', ''),
        visits: p.total_visits,
        avgDwell: Math.round(p.avg_dwell_time || 0),
        fill: COLORS[i % COLORS.length]
    }));

    return (
        <div className="space-y-6 max-w-[1400px]">
            <div>
                <h2 className="text-xl font-bold text-gray-800">Section Popularity Index</h2>
                <p className="text-sm text-gray-500 mt-0.5">Zone engagement ranking based on visitor interactions</p>
            </div>

            {/* Popularity Chart */}
            <div className="card p-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-4">Zone Popularity Ranking</h3>
                <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="zone" tick={{ fontSize: 11, fill: '#64748b' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                        <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                        <Bar dataKey="visits" radius={[6, 6, 0, 0]} name="Total Visits">
                            {chartData.map((entry, i) => (
                                <Cell key={i} fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Noise Filtering Stats */}
                <div className="card p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <Filter className="w-4 h-4 text-blue-500" />
                        <h3 className="text-sm font-semibold text-gray-700">Noise Filtering Analysis</h3>
                    </div>
                    <p className="text-xs text-gray-400 mb-4">Visits with dwell time &lt; 3 seconds filtered as pass-by traffic</p>
                    <div className="space-y-3">
                        {noiseStats.map((ns, i) => {
                            const total = (ns.valid_visits || 0) + (ns.passby_traffic || 0);
                            const validPercent = total > 0 ? Math.round((ns.valid_visits / total) * 100) : 0;
                            return (
                                <div key={i} className="p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs font-medium text-gray-700">{ns._id}</span>
                                        <span className="text-[10px] text-gray-400">{validPercent}% valid</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                                        <span className="flex items-center gap-1"><Users className="w-3 h-3 text-green-500" /> Valid: {ns.valid_visits}</span>
                                        <span className="flex items-center gap-1"><Users className="w-3 h-3 text-gray-400" /> Pass-by: {ns.passby_traffic}</span>
                                    </div>
                                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                        <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${validPercent}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Dwell Time vs Conversion */}
                <div className="card p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <Clock className="w-4 h-4 text-violet-500" />
                        <h3 className="text-sm font-semibold text-gray-700">Dwell Time vs Conversion</h3>
                    </div>
                    <p className="text-xs text-gray-400 mb-4">Simulated conversion analysis based on zone engagement</p>
                    <div className="space-y-3">
                        {conversion.map((c, i) => (
                            <div key={i} className="p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-gray-700">{c.zone}</span>
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${c.conversion_rate > 50 ? 'bg-green-100 text-green-700' : c.conversion_rate > 30 ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                                        }`}>
                                        {c.conversion_rate}% conversion
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 text-[11px] text-gray-500 mb-2">
                                    <span>Avg Dwell: {c.avg_dwell}s</span>
                                    <span>Visits: {c.visits}</span>
                                    <span>Engagement: {c.engagement_score}%</span>
                                </div>
                                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-blue-400 to-violet-500 rounded-full transition-all" style={{ width: `${c.engagement_score}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
