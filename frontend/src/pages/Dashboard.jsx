import { useEffect, useState } from 'react';
import { Users, UserCheck, Clock, TrendingUp, Activity, Eye, UserX, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import StatCard from '../components/StatCard';
import InsightPanel from '../components/InsightPanel';
import { fetchOverview, fetchVisitorBreakdown, fetchInsights, fetchSentimentDistribution, fetchZonePopularity } from '../api';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#ef4444'];

export default function Dashboard() {
    const [overview, setOverview] = useState(null);
    const [breakdown, setBreakdown] = useState(null);
    const [insights, setInsights] = useState([]);
    const [sentimentDist, setSentimentDist] = useState([]);
    const [zonePopularity, setZonePopularity] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [ovRes, bdRes, inRes, stRes, zpRes] = await Promise.all([
                    fetchOverview(),
                    fetchVisitorBreakdown(),
                    fetchInsights(8),
                    fetchSentimentDistribution(),
                    fetchZonePopularity()
                ]);
                setOverview(ovRes.data);
                setBreakdown(bdRes.data);
                setInsights(inRes.data);
                setSentimentDist(stRes.data);
                setZonePopularity(zpRes.data);
            } catch (e) { console.error('Error loading dashboard:', e); }
            setLoading(false);
        };
        load();
        const interval = setInterval(load, 12000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
                    <p className="text-sm text-gray-400 mt-3">Loading analytics...</p>
                </div>
            </div>
        );
    }

    const hourlyData = overview?.hourly_footfall?.map(h => ({
        hour: `${h.hour}:00`,
        visitors: h.count
    })) || [];

    const sentimentPieData = sentimentDist.map(s => ({
        name: s._id?.charAt(0).toUpperCase() + s._id?.slice(1),
        value: s.count
    }));

    const sentimentColors = { Interested: '#10b981', Neutral: '#3b82f6', Confused: '#f59e0b', Dissatisfied: '#ef4444' };

    const zoneData = zonePopularity.map(z => ({
        zone: z._id?.replace(' Tiles', ''),
        visits: z.total_visits,
        avgDwell: Math.round(z.avg_dwell_time || 0)
    }));

    return (
        <div className="space-y-6 max-w-[1400px]">
            {/* Page Title */}
            <div>
                <h2 className="text-xl font-bold text-gray-800">Dashboard Overview</h2>
                <p className="text-sm text-gray-500 mt-0.5">Real-time showroom analytics for Orientbell OBTB</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Total Footfall"
                    value={overview?.total_footfall || 0}
                    subtitle="Today's total entries"
                    icon={Users}
                    color="blue"
                    trend="up"
                    trendValue="+12% vs yesterday"
                />
                <StatCard
                    title="Unique Customers"
                    value={overview?.customers || 0}
                    subtitle={`Staff: ${overview?.staff_detected || 0} detected`}
                    icon={UserCheck}
                    color="green"
                    trend="up"
                    trendValue={`${overview?.active_now || 0} active now`}
                />
                <StatCard
                    title="Avg Dwell Time"
                    value={`${overview?.avg_dwell_time || 0}s`}
                    subtitle="Per valid zone visit"
                    icon={Clock}
                    color="purple"
                    trend="up"
                    trendValue="+8% engagement"
                />
                <StatCard
                    title="Peak Hour"
                    value={overview?.peak_hours?.[0] ? `${overview.peak_hours[0].hour}:00` : 'N/A'}
                    subtitle={`${overview?.peak_hours?.[0]?.count || 0} visitors`}
                    icon={TrendingUp}
                    color="orange"
                />
            </div>

            {/* Staff vs Customer Badge */}
            <div className="card p-4">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-blue-500" />
                        <span className="text-sm font-semibold text-gray-700">Smart Detection Dashboard</span>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                            <span className="text-gray-600">Visitors Today: <strong className="text-gray-800">{breakdown?.total_footfall || 0}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                            <span className="text-gray-600">Staff Detected: <strong className="text-gray-800">{breakdown?.staff_detected || 0}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="text-gray-600">Customers: <strong className="text-gray-800">{breakdown?.customers || 0}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse-soft"></div>
                            <span className="text-gray-600">Active Now: <strong className="text-green-600">{breakdown?.active_now || 0}</strong></span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Hourly Footfall */}
                <div className="card p-5 lg:col-span-2">
                    <h3 className="text-sm font-semibold text-gray-700 mb-4">Hourly Footfall Distribution</h3>
                    <ResponsiveContainer width="100%" height={240}>
                        <AreaChart data={hourlyData}>
                            <defs>
                                <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                            <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                            <Area type="monotone" dataKey="visitors" stroke="#3b82f6" strokeWidth={2} fill="url(#colorVisitors)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Sentiment Distribution Pie */}
                <div className="card p-5">
                    <h3 className="text-sm font-semibold text-gray-700 mb-4">Customer Sentiment</h3>
                    <ResponsiveContainer width="100%" height={240}>
                        <PieChart>
                            <Pie data={sentimentPieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                                {sentimentPieData.map((entry, index) => (
                                    <Cell key={index} fill={sentimentColors[entry.name] || COLORS[index]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap gap-3 justify-center mt-2">
                        {sentimentPieData.map((s, i) => (
                            <div key={i} className="flex items-center gap-1 text-[11px] text-gray-500">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: sentimentColors[s.name] || COLORS[i] }} />
                                {s.name}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Zone Popularity + Insights */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="card p-5">
                    <h3 className="text-sm font-semibold text-gray-700 mb-4">Zone Engagement Overview</h3>
                    <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={zoneData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                            <YAxis type="category" dataKey="zone" width={80} tick={{ fontSize: 11, fill: '#64748b' }} />
                            <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                            <Bar dataKey="visits" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <InsightPanel insights={insights} />
            </div>
        </div>
    );
}
