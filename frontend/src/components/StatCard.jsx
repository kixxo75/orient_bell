import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'blue', trend, trendValue }) {
    const colorClasses = {
        blue: 'from-blue-500 to-blue-600',
        green: 'from-emerald-500 to-emerald-600',
        purple: 'from-violet-500 to-violet-600',
        orange: 'from-amber-500 to-orange-500',
        cyan: 'from-cyan-500 to-blue-500',
        rose: 'from-rose-500 to-pink-500',
    };

    const bgLight = {
        blue: 'bg-blue-50',
        green: 'bg-emerald-50',
        purple: 'bg-violet-50',
        orange: 'bg-amber-50',
        cyan: 'bg-cyan-50',
        rose: 'bg-rose-50',
    };

    return (
        <div className="card p-5 animate-fade-in">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{title}</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
                    {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
                    {trend && (
                        <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-500' : 'text-gray-400'}`}>
                            {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : trend === 'down' ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                            <span>{trendValue}</span>
                        </div>
                    )}
                </div>
                {Icon && (
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center shadow-sm`}>
                        <Icon className="w-5 h-5 text-white" />
                    </div>
                )}
            </div>
        </div>
    );
}
