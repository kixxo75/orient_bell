import { useEffect, useState } from 'react';
import { Bell, Search, User, Wifi } from 'lucide-react';
import { fetchVisitorBreakdown } from '../api';

export default function Header() {
    const [breakdown, setBreakdown] = useState(null);
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetchVisitorBreakdown();
                setBreakdown(res.data);
            } catch (e) { /* API not ready yet */ }
        };
        fetchData();
        const interval = setInterval(fetchData, 10000);
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => { clearInterval(interval); clearInterval(timer); };
    }, []);

    return (
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-soft">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-200 w-72">
                    <Search className="w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search analytics..."
                        className="bg-transparent text-sm text-gray-600 outline-none w-full placeholder:text-gray-400"
                    />
                </div>
            </div>

            <div className="flex items-center gap-5">
                {breakdown && (
                    <div className="flex items-center gap-4 text-xs">
                        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-green-50 rounded-full border border-green-100">
                            <Wifi className="w-3 h-3 text-green-500" />
                            <span className="font-medium text-green-700">{breakdown.active_now || 0} Active</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 rounded-full border border-blue-100">
                            <span className="font-medium text-blue-700">{breakdown.customers || 0} Visitors</span>
                        </div>
                    </div>
                )}

                <div className="text-right">
                    <p className="text-xs font-medium text-gray-700">{time.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                    <p className="text-[11px] text-gray-400">{time.toLocaleTimeString('en-IN')}</p>
                </div>

                <button className="relative p-2 hover:bg-gray-50 rounded-lg transition-colors">
                    <Bell className="w-5 h-5 text-gray-500" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                </button>

                <div className="flex items-center gap-2 pl-4 border-l border-gray-200">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                        SM
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-gray-700">Showroom Mgr</p>
                        <p className="text-[10px] text-gray-400">OBTB Delhi</p>
                    </div>
                </div>
            </div>
        </header>
    );
}
