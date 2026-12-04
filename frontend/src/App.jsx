import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import LiveMonitor from './pages/LiveMonitor';
import Heatmap from './pages/Heatmap';
import SectionPopularity from './pages/SectionPopularity';
import TileSizePreference from './pages/TileSizePreference';
import SentimentAnalysis from './pages/SentimentAnalysis';
import Reports from './pages/Reports';

function App() {
    return (
        <Router>
            <div className="flex h-screen bg-gray-50">
                <Sidebar />
                <div className="flex-1 flex flex-col overflow-hidden">
                    <Header />
                    <main className="flex-1 overflow-y-auto p-6">
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/live-monitor" element={<LiveMonitor />} />
                            <Route path="/heatmap" element={<Heatmap />} />
                            <Route path="/section-popularity" element={<SectionPopularity />} />
                            <Route path="/tile-preference" element={<TileSizePreference />} />
                            <Route path="/sentiment" element={<SentimentAnalysis />} />
                            <Route path="/reports" element={<Reports />} />
                        </Routes>
                    </main>
                </div>
            </div>
        </Router>
    );
}

export default App;
