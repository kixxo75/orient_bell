import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Video,
    Flame,
    BarChart3,
    Maximize2,
    SmilePlus,
    FileSpreadsheet,
    Eye
} from 'lucide-react';

const navItems = [
    { path: '/', label: 'Dashboard Overview', icon: LayoutDashboard },
    { path: '/live-monitor', label: 'Live Showroom Monitor', icon: Video },
    { path: '/heatmap', label: 'Movement Heatmap', icon: Flame },
    { path: '/section-popularity', label: 'Section Popularity', icon: BarChart3 },
    { path: '/tile-preference', label: 'Tile Size Preference', icon: Maximize2 },
    { path: '/sentiment', label: 'Customer Sentiment', icon: SmilePlus },
    { path: '/reports', label: 'Reports & Export', icon: FileSpreadsheet },
];

export default function Sidebar() {
    return (
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-soft">
            {/* Brand */}
            <div className="p-5 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-md">
                        <Eye className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-gray-800 tracking-tight">VisionSense</h1>
                        <p className="text-[10px] font-medium text-blue-600 uppercase tracking-widest">AI Analytics</p>
                    </div>
                </div>
                <div className="mt-3 px-2 py-1.5 bg-blue-50 rounded-lg">
                    <p className="text-[11px] text-blue-700 font-medium">Orientbell Limited</p>
                    <p className="text-[10px] text-blue-500">OBTB Showroom Intelligence</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
                <p className="px-3 mb-2 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Analytics</p>
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/'}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ${isActive
                                ? 'bg-blue-50 text-blue-700 shadow-sm'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <item.icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-500'}`} />
                                <span className="truncate">{item.label}</span>
                                {item.path === '/live-monitor' && (
                                    <span className="ml-auto live-dot" />
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100">
                <div className="flex items-center gap-2 text-[11px] text-gray-400">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse-soft" />
                    <span>System Active</span>
                </div>
                <p className="text-[10px] text-gray-300 mt-1">VisionSense v1.0 • AI Powered</p>
            </div>
        </aside>
    );
}
