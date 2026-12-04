import { useState } from 'react';
import { FileSpreadsheet, Download, CheckCircle, FileText, BarChart3, SmilePlus, Maximize2, Filter } from 'lucide-react';
import { exportReport } from '../api';

export default function Reports() {
    const [downloading, setDownloading] = useState(false);
    const [downloaded, setDownloaded] = useState(false);

    const handleExport = async () => {
        setDownloading(true);
        try {
            const url = exportReport();
            const link = document.createElement('a');
            link.href = url;
            link.download = 'VisionSense_Report.xlsx';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setDownloaded(true);
            setTimeout(() => setDownloaded(false), 5000);
        } catch (e) {
            console.error('Export failed:', e);
        }
        setDownloading(false);
    };

    const reportSheets = [
        {
            name: 'Visitor Analytics',
            icon: FileText,
            description: 'Detailed visitor tracking data with entry/exit times, zones visited, and dwell times',
            color: 'blue',
            fields: ['Visitor ID', 'Entry Time', 'Exit Time', 'Status', 'Dwell Time', 'Zones Visited']
        },
        {
            name: 'Zone Engagement',
            icon: BarChart3,
            description: 'Zone-wise engagement metrics including visit counts and average dwell times',
            color: 'green',
            fields: ['Zone', 'Total Visits', 'Avg Dwell Time', 'Max Dwell Time', 'Total Dwell Time']
        },
        {
            name: 'Sentiment Scores',
            icon: SmilePlus,
            description: 'Emotion analysis results per zone with confidence scores',
            color: 'purple',
            fields: ['Zone', 'Emotion', 'Count', 'Avg Confidence']
        },
        {
            name: 'Tile Size Preferences',
            icon: Maximize2,
            description: 'Small vs large tile preference analysis across zones',
            color: 'orange',
            fields: ['Zone', 'Tile Size', 'Total Visits', 'Avg Dwell Time']
        },
        {
            name: 'Noise Filtering',
            icon: Filter,
            description: 'Pass-by traffic filtering statistics showing valid vs noise visits',
            color: 'cyan',
            fields: ['Zone', 'Valid Visits', 'Pass-by Traffic', 'Noise Ratio']
        }
    ];

    const cardColors = {
        blue: 'from-blue-500 to-blue-600',
        green: 'from-emerald-500 to-emerald-600',
        purple: 'from-violet-500 to-violet-600',
        orange: 'from-amber-500 to-orange-500',
        cyan: 'from-cyan-500 to-blue-500',
    };

    return (
        <div className="space-y-6 max-w-[1400px]">
            <div>
                <h2 className="text-xl font-bold text-gray-800">Reports & Data Export</h2>
                <p className="text-sm text-gray-500 mt-0.5">Export comprehensive analytics reports in Excel format</p>
            </div>

            {/* Export Card */}
            <div className="card p-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                            <FileSpreadsheet className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">VisionSense Analytics Report</h3>
                            <p className="text-sm text-gray-500">Multi-sheet Excel workbook with all analytics data</p>
                            <p className="text-xs text-gray-400 mt-1">Contains 5 sheets: Visitor Analytics, Zone Engagement, Sentiment Scores, Tile Preferences, Noise Filtering</p>
                        </div>
                    </div>
                    <button
                        onClick={handleExport}
                        disabled={downloading}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 shadow-md hover:shadow-lg ${downloaded
                                ? 'bg-green-500 text-white'
                                : downloading
                                    ? 'bg-gray-200 text-gray-500 cursor-wait'
                                    : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800'
                            }`}
                    >
                        {downloaded ? (
                            <><CheckCircle className="w-4 h-4" /> Downloaded</>
                        ) : downloading ? (
                            <><div className="w-4 h-4 border-2 border-gray-400 border-t-white rounded-full animate-spin" /> Generating...</>
                        ) : (
                            <><Download className="w-4 h-4" /> Export Excel Report</>
                        )}
                    </button>
                </div>
            </div>

            {/* Sheet Previews */}
            <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-600">Report Contents</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {reportSheets.map((sheet, i) => (
                        <div key={i} className="card p-5 animate-fade-in" style={{ animationDelay: `${i * 80}ms` }}>
                            <div className="flex items-center gap-3 mb-3">
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cardColors[sheet.color]} flex items-center justify-center shadow-sm`}>
                                    <sheet.icon className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-semibold text-gray-800">{sheet.name}</h4>
                                    <p className="text-[10px] text-gray-400">Excel Sheet</p>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mb-3">{sheet.description}</p>
                            <div>
                                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Columns</p>
                                <div className="flex flex-wrap gap-1">
                                    {sheet.fields.map((field, j) => (
                                        <span key={j} className="text-[10px] px-2 py-0.5 bg-gray-50 text-gray-500 rounded-full border border-gray-100">
                                            {field}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Report Info */}
            <div className="card p-5 bg-blue-50 border-blue-100">
                <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold text-blue-800">About Report Export</h4>
                        <p className="text-xs text-blue-600 mt-1 leading-relaxed">
                            Reports include all real-time data collected by the VisionSense AI system. Data is aggregated from person detection (YOLOv8), visitor tracking (DeepSORT), sentiment analysis (DeepFace/FER), and zone mapping pipelines. Staff members detected via badge color recognition are excluded from customer analytics.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
