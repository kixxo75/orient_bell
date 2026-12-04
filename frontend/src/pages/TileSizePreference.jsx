import { useEffect, useState } from 'react';
import { Maximize2, Minimize2, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { fetchTilePreference } from '../api';

export default function TileSizePreference() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetchTilePreference();
                setData(res.data);
            } catch (e) { console.error(e); }
            setLoading(false);
        };
        load();
        const interval = setInterval(load, 20000);
        return () => clearInterval(interval);
    }, []);

    if (loading || !data) {
        return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div></div>;
    }

    const totalVisits = (data.small_tiles.total_visits || 0) + (data.large_tiles.total_visits || 0);
    const smallPercent = totalVisits > 0 ? Math.round((data.small_tiles.total_visits / totalVisits) * 100) : 0;
    const largePercent = 100 - smallPercent;

    const pieData = [
        { name: 'Small Tiles', value: data.small_tiles.total_visits, fill: '#06b6d4' },
        { name: 'Large Format', value: data.large_tiles.total_visits, fill: '#8b5cf6' },
    ];

    const zoneData = (data.per_zone || []).map(z => ({
        zone: z._id?.replace(' Tiles', ''),
        visits: z.visits,
        avgDwell: Math.round(z.avg_dwell || 0),
        fill: z.tile_size === 'large' ? '#8b5cf6' : z.tile_size === 'small' ? '#06b6d4' : '#6b7280'
    }));

    return (
        <div className="space-y-6 max-w-[1400px]">
            <div>
                <h2 className="text-xl font-bold text-gray-800">Tile Size Preference Report</h2>
                <p className="text-sm text-gray-500 mt-0.5">Customer interest comparison: Small Tiles vs Large Format Slabs</p>
            </div>

            {/* Comparison Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="card p-5 border-l-4 border-l-cyan-500">
                    <div className="flex items-center gap-2 mb-3">
                        <Minimize2 className="w-5 h-5 text-cyan-500" />
                        <h3 className="text-sm font-semibold text-gray-700">Small Tiles</h3>
                    </div>
                    <p className="text-3xl font-bold text-gray-800">{data.small_tiles.total_visits}</p>
                    <p className="text-xs text-gray-400 mt-1">Visits across {data.small_tiles.zones?.length || 0} zones</p>
                    <div className="mt-3 flex items-center gap-3 text-xs text-gray-500">
                        <span>Avg Dwell: {data.small_tiles.avg_dwell}s</span>
                        <span className="text-cyan-600 font-semibold">{smallPercent}%</span>
                    </div>
                    <div className="text-[11px] text-gray-400 mt-2">
                        Zones: {data.small_tiles.zones?.join(', ')}
                    </div>
                </div>

                <div className="card p-5 border-l-4 border-l-violet-500">
                    <div className="flex items-center gap-2 mb-3">
                        <Maximize2 className="w-5 h-5 text-violet-500" />
                        <h3 className="text-sm font-semibold text-gray-700">Large Format</h3>
                    </div>
                    <p className="text-3xl font-bold text-gray-800">{data.large_tiles.total_visits}</p>
                    <p className="text-xs text-gray-400 mt-1">Visits across {data.large_tiles.zones?.length || 0} zones</p>
                    <div className="mt-3 flex items-center gap-3 text-xs text-gray-500">
                        <span>Avg Dwell: {data.large_tiles.avg_dwell}s</span>
                        <span className="text-violet-600 font-semibold">{largePercent}%</span>
                    </div>
                    <div className="text-[11px] text-gray-400 mt-2">
                        Zones: {data.large_tiles.zones?.join(', ')}
                    </div>
                </div>

                <div className="card p-5 flex flex-col items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-blue-500 mb-2" />
                    <p className="text-sm font-semibold text-gray-700 mb-1">Preference Winner</p>
                    <p className={`text-2xl font-bold ${largePercent > smallPercent ? 'text-violet-600' : 'text-cyan-600'}`}>
                        {largePercent > smallPercent ? 'Large Format' : 'Small Tiles'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                        Preferred by {Math.max(largePercent, smallPercent)}% of visitors
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Pie Chart */}
                <div className="card p-5">
                    <h3 className="text-sm font-semibold text-gray-700 mb-4">Visit Distribution</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                {pieData.map((entry, i) => (
                                    <Cell key={i} fill={entry.fill} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Bar Chart per zone */}
                <div className="card p-5">
                    <h3 className="text-sm font-semibold text-gray-700 mb-4">Per Zone Breakdown</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={zoneData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="zone" tick={{ fontSize: 10, fill: '#64748b' }} />
                            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                            <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                            <Bar dataKey="visits" radius={[6, 6, 0, 0]} name="Visits">
                                {zoneData.map((entry, i) => (
                                    <Cell key={i} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="flex items-center gap-4 mt-2 justify-center text-xs text-gray-500">
                        <span className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded bg-cyan-500" /> Small Tiles</span>
                        <span className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded bg-violet-500" /> Large Format</span>
                        <span className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded bg-gray-500" /> Mixed</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
