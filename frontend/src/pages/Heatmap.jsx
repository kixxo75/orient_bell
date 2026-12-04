import { useEffect, useState } from 'react';
import { Flame, Clock, Users, Eye } from 'lucide-react';
import { fetchHeatmap } from '../api';

function getHeatColor(intensity) {
    if (intensity > 0.75) return 'rgba(239, 68, 68, 0.7)';
    if (intensity > 0.5) return 'rgba(245, 158, 11, 0.6)';
    if (intensity > 0.25) return 'rgba(59, 130, 246, 0.4)';
    return 'rgba(59, 130, 246, 0.15)';
}

function getHeatLabel(intensity) {
    if (intensity > 0.75) return 'Very High';
    if (intensity > 0.5) return 'High';
    if (intensity > 0.25) return 'Medium';
    return 'Low';
}

export default function Heatmap() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetchHeatmap();
                setData(res.data);
            } catch (e) { console.error(e); }
            setLoading(false);
        };
        load();
        const interval = setInterval(load, 15000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    const maxVisits = Math.max(...data.map(d => d.visit_count), 1);

    return (
        <div className="space-y-6 max-w-[1400px]">
            <div>
                <h2 className="text-xl font-bold text-gray-800">Movement Heatmap</h2>
                <p className="text-sm text-gray-500 mt-0.5">Customer movement density overlaid on showroom blueprint</p>
            </div>

            {/* Legend */}
            <div className="card p-4 flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-6">
                    <span className="text-sm font-medium text-gray-600">Engagement Intensity:</span>
                    <div className="flex items-center gap-3">
                        {[
                            { color: 'rgba(59,130,246,0.15)', label: 'Low' },
                            { color: 'rgba(59,130,246,0.4)', label: 'Medium' },
                            { color: 'rgba(245,158,11,0.6)', label: 'High' },
                            { color: 'rgba(239,68,68,0.7)', label: 'Very High' },
                        ].map((l, i) => (
                            <span key={i} className="flex items-center gap-1.5 text-xs text-gray-500">
                                <div className="w-4 h-4 rounded" style={{ backgroundColor: l.color }}></div>
                                {l.label}
                            </span>
                        ))}
                    </div>
                </div>
                <span className="text-xs text-gray-400">Auto-refreshes every 15s</span>
            </div>

            {/* Heatmap Blueprint */}
            <div className="card p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Flame className="w-4 h-4 text-orange-500" />
                    <span className="text-sm font-semibold text-gray-700">OBTB Showroom Floor — Blueprint View</span>
                </div>
                <div className="relative bg-gray-50 rounded-xl border-2 border-gray-200 p-8" style={{ minHeight: '480px' }}>
                    {/* Entrance label */}
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 px-4 py-1 bg-gray-700 text-white text-xs font-medium rounded-b-lg">
                        ENTRANCE
                    </div>

                    {/* Zone grid */}
                    <div className="grid grid-cols-3 gap-6 mt-6">
                        {data.map((zone, i) => (
                            <div
                                key={i}
                                className="relative rounded-xl border-2 transition-all duration-500 cursor-pointer hover:scale-[1.02]"
                                style={{
                                    backgroundColor: getHeatColor(zone.intensity),
                                    borderColor: zone.color || '#3b82f6',
                                    minHeight: '170px'
                                }}
                            >
                                <div className="p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <h4 className="text-sm font-bold text-gray-800">{zone.zone_name}</h4>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${zone.intensity > 0.5 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                            }`}>
                                            {getHeatLabel(zone.intensity)}
                                        </span>
                                    </div>
                                    <div className="space-y-2 text-xs text-gray-600">
                                        <div className="flex items-center gap-1.5">
                                            <Users className="w-3 h-3" />
                                            <span>{zone.visit_count} visits</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Clock className="w-3 h-3" />
                                            <span>Avg {zone.avg_dwell_time}s dwell</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Eye className="w-3 h-3" />
                                            <span>Total {zone.total_dwell_time}s</span>
                                        </div>
                                    </div>
                                    {/* Intensity bar */}
                                    <div className="mt-3">
                                        <div className="h-1.5 bg-white/50 rounded-full overflow-hidden">
                                            <div
                                                className="h-full rounded-full transition-all duration-700"
                                                style={{
                                                    width: `${zone.intensity * 100}%`,
                                                    backgroundColor: zone.color || '#3b82f6'
                                                }}
                                            />
                                        </div>
                                        <p className="text-[10px] text-gray-500 mt-1">{Math.round(zone.intensity * 100)}% intensity</p>
                                    </div>
                                </div>
                                {/* Tile size badge */}
                                <div className="absolute bottom-2 right-2">
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${zone.tile_size === 'large' ? 'bg-violet-100 text-violet-700' : zone.tile_size === 'small' ? 'bg-cyan-100 text-cyan-700' : 'bg-gray-100 text-gray-600'
                                        }`}>
                                        {zone.tile_size === 'large' ? '⬛ Large' : zone.tile_size === 'small' ? '◻ Small' : '⊞ Mixed'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Exit label */}
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-4 py-1 bg-gray-500 text-white text-xs font-medium rounded-t-lg">
                        EXIT
                    </div>
                </div>
            </div>

            {/* Stats table */}
            <div className="card p-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Zone Engagement Breakdown</h3>
                <table className="w-full text-xs">
                    <thead>
                        <tr className="border-b border-gray-100">
                            <th className="text-left py-2 px-3 text-gray-500 font-medium">Zone</th>
                            <th className="text-left py-2 px-3 text-gray-500 font-medium">Tile Size</th>
                            <th className="text-left py-2 px-3 text-gray-500 font-medium">Visits</th>
                            <th className="text-left py-2 px-3 text-gray-500 font-medium">Avg Dwell (s)</th>
                            <th className="text-left py-2 px-3 text-gray-500 font-medium">Total Dwell (s)</th>
                            <th className="text-left py-2 px-3 text-gray-500 font-medium">Intensity</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.sort((a, b) => b.intensity - a.intensity).map((z, i) => (
                            <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                                <td className="py-2 px-3 font-medium text-gray-800">{z.zone_name}</td>
                                <td className="py-2 px-3">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${z.tile_size === 'large' ? 'bg-violet-50 text-violet-600' : z.tile_size === 'small' ? 'bg-cyan-50 text-cyan-600' : 'bg-gray-50 text-gray-500'
                                        }`}>{z.tile_size}</span>
                                </td>
                                <td className="py-2 px-3 text-gray-600">{z.visit_count}</td>
                                <td className="py-2 px-3 text-gray-600">{z.avg_dwell_time}</td>
                                <td className="py-2 px-3 text-gray-600">{z.total_dwell_time}</td>
                                <td className="py-2 px-3">
                                    <div className="flex items-center gap-2">
                                        <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                            <div className="h-full rounded-full" style={{ width: `${z.intensity * 100}%`, backgroundColor: z.color }} />
                                        </div>
                                        <span className="text-gray-500">{Math.round(z.intensity * 100)}%</span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
