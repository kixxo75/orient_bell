import { useEffect, useState, useRef } from 'react';
import { Video, User, Shield, MapPin, Clock } from 'lucide-react';
import { fetchActiveVisitors, fetchZones } from '../api';
import io from 'socket.io-client';

const ZONE_COLORS = {
    'Wall Tiles': '#3b82f6',
    'Floor Tiles': '#10b981',
    'Kitchen Tiles': '#f59e0b',
    'Living Room Tiles': '#8b5cf6',
    'Bathroom Tiles': '#ec4899',
    'Elevation Tiles': '#ef4444',
};

export default function LiveMonitor() {
    const [visitors, setVisitors] = useState([]);
    const [zones, setZones] = useState([]);
    const [events, setEvents] = useState([]);
    const [detections, setDetections] = useState([]);
    const canvasRef = useRef(null);

    useEffect(() => {
        const load = async () => {
            try {
                const [vRes, zRes] = await Promise.all([fetchActiveVisitors(), fetchZones()]);
                setVisitors(vRes.data);
                setZones(zRes.data);
            } catch (e) { console.error(e); }
        };
        load();

        const socket = io('http://localhost:5000');
        socket.on('visitor_update', (data) => {
            setEvents(prev => [{ ...data, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 30));
            if (data.type === 'new_visitor') {
                setDetections(prev => [...prev, {
                    id: data.visitor_id,
                    x: 50 + Math.random() * 650,
                    y: 30 + Math.random() * 370,
                    isStaff: data.is_staff
                }].slice(-15));
            }
            if (data.type === 'visitor_exit') {
                setDetections(prev => prev.filter(d => d.id !== data.visitor_id));
            }
        });
        socket.on('zone_activity', (data) => {
            setEvents(prev => [{ ...data, type: 'zone_activity', time: new Date().toLocaleTimeString() }, ...prev].slice(0, 30));
        });

        const interval = setInterval(load, 8000);
        // Simulate initial bounding boxes
        const initial = Array.from({ length: 8 }, (_, i) => ({
            id: `VIS-${String(i + 1).padStart(4, '0')}`,
            x: 60 + Math.random() * 640,
            y: 40 + Math.random() * 360,
            isStaff: Math.random() < 0.06
        }));
        setDetections(initial);

        return () => { socket.disconnect(); clearInterval(interval); };
    }, []);

    // Draw bounding boxes on canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw zones
        const zoneCoords = [
            { name: 'Wall Tiles', x: 30, y: 25, w: 210, h: 160 },
            { name: 'Floor Tiles', x: 270, y: 25, w: 210, h: 160 },
            { name: 'Kitchen Tiles', x: 510, y: 25, w: 210, h: 160 },
            { name: 'Living Room Tiles', x: 30, y: 215, w: 210, h: 160 },
            { name: 'Bathroom Tiles', x: 270, y: 215, w: 210, h: 160 },
            { name: 'Elevation Tiles', x: 510, y: 215, w: 210, h: 160 },
        ];

        zoneCoords.forEach(z => {
            ctx.fillStyle = (ZONE_COLORS[z.name] || '#3b82f6') + '12';
            ctx.fillRect(z.x, z.y, z.w, z.h);
            ctx.strokeStyle = (ZONE_COLORS[z.name] || '#3b82f6') + '40';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(z.x, z.y, z.w, z.h);
            ctx.fillStyle = ZONE_COLORS[z.name] || '#3b82f6';
            ctx.font = '11px Inter, sans-serif';
            ctx.fillText(z.name, z.x + 8, z.y + 18);
        });

        // Draw bounding boxes for detected persons
        detections.forEach(d => {
            const color = d.isStaff ? '#f59e0b' : '#10b981';
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.strokeRect(d.x, d.y, 35, 55);

            ctx.fillStyle = color;
            ctx.fillRect(d.x, d.y - 16, d.isStaff ? 44 : 50, 14);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 9px Inter, sans-serif';
            ctx.fillText(d.isStaff ? 'STAFF' : d.id, d.x + 2, d.y - 5);
        });

        // Camera overlay text
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`CAM-01 | LIVE | ${new Date().toLocaleTimeString()} | Persons: ${detections.length}`, 30, canvas.height - 12);
    }, [detections]);

    return (
        <div className="space-y-6 max-w-[1400px]">
            <div>
                <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-gray-800">Live Showroom Monitor</h2>
                    <span className="live-dot ml-1" />
                    <span className="text-xs text-green-600 font-medium">LIVE</span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">Real-time CCTV feed with AI person detection & tracking</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Camera Feed */}
                <div className="card p-4 lg:col-span-2">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Video className="w-4 h-4 text-red-500" />
                            <span className="text-sm font-semibold text-gray-700">Camera Feed — Showroom Floor</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] px-2 py-0.5 bg-red-50 text-red-600 font-medium rounded-full border border-red-100">● REC</span>
                            <span className="text-[10px] text-gray-400">YOLOv8n + DeepSORT</span>
                        </div>
                    </div>
                    <div className="relative bg-gray-900 rounded-lg overflow-hidden">
                        <canvas ref={canvasRef} width={750} height={420} className="w-full bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg" />
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded-sm bg-green-500" /> Customer</span>
                        <span className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded-sm bg-amber-500" /> Staff</span>
                        <span>Detections: {detections.length}</span>
                        <span>Model: YOLOv8n @ 30fps</span>
                    </div>
                </div>

                {/* Event Feed */}
                <div className="card p-4">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Live Activity Feed</h3>
                    <div className="space-y-2 max-h-[400px] overflow-y-auto">
                        {events.length === 0 && (
                            <p className="text-xs text-gray-400 text-center py-8">Waiting for events...</p>
                        )}
                        {events.map((ev, i) => (
                            <div key={i} className="flex items-start gap-2 p-2 bg-gray-50 rounded-lg animate-fade-in text-xs">
                                {ev.type === 'new_visitor' && <User className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />}
                                {ev.type === 'visitor_exit' && <User className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />}
                                {ev.type === 'staff_detected' && <Shield className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />}
                                {ev.type === 'zone_activity' && <MapPin className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />}
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-gray-700">
                                        {ev.type === 'new_visitor' && `${ev.visitor_id} entered showroom`}
                                        {ev.type === 'visitor_exit' && `${ev.visitor_id} exited (${ev.total_dwell}s)`}
                                        {ev.type === 'staff_detected' && `Staff detected: ${ev.visitor_id}`}
                                        {ev.type === 'zone_activity' && `${ev.visitor_id} → ${ev.zone_name} (${ev.dwell_time}s)`}
                                    </p>
                                    <p className="text-gray-400">{ev.time}</p>
                                </div>
                                {ev.is_passby && <span className="text-[10px] px-1.5 py-0.5 bg-gray-200 rounded text-gray-500">pass-by</span>}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Active Visitors Table */}
            <div className="card p-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Active Visitors ({visitors.length})</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-gray-100">
                                <th className="text-left py-2 px-3 text-gray-500 font-medium">Visitor ID</th>
                                <th className="text-left py-2 px-3 text-gray-500 font-medium">Entry Time</th>
                                <th className="text-left py-2 px-3 text-gray-500 font-medium">Current Zone</th>
                                <th className="text-left py-2 px-3 text-gray-500 font-medium">Type</th>
                                <th className="text-left py-2 px-3 text-gray-500 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visitors.slice(0, 12).map((v, i) => (
                                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                                    <td className="py-2 px-3 font-medium text-gray-800">{v.visitor_id}</td>
                                    <td className="py-2 px-3 text-gray-500">{new Date(v.entry_time).toLocaleTimeString()}</td>
                                    <td className="py-2 px-3">
                                        {v.current_zone ? (
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{
                                                backgroundColor: (ZONE_COLORS[v.current_zone] || '#3b82f6') + '15',
                                                color: ZONE_COLORS[v.current_zone] || '#3b82f6'
                                            }}>
                                                {v.current_zone}
                                            </span>
                                        ) : <span className="text-gray-400">Moving</span>}
                                    </td>
                                    <td className="py-2 px-3">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${v.is_staff ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                                            {v.is_staff ? 'Staff' : 'Customer'}
                                        </span>
                                    </td>
                                    <td className="py-2 px-3">
                                        <span className="flex items-center gap-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse-soft" />
                                            <span className="text-green-600 font-medium">Active</span>
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
