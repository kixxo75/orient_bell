import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE,
    timeout: 10000,
});

export const fetchOverview = () => api.get('/analytics/overview');
export const fetchVisitorBreakdown = () => api.get('/visitors/breakdown');
export const fetchActiveVisitors = () => api.get('/visitors/active');
export const fetchZones = () => api.get('/zones');
export const fetchZonePopularity = () => api.get('/zones/popularity');
export const fetchDwellStats = () => api.get('/dwelltime');
export const fetchNoiseStats = () => api.get('/dwelltime/noise-stats');
export const fetchSentiment = () => api.get('/sentiment');
export const fetchSentimentDistribution = () => api.get('/sentiment/distribution');
export const fetchSentimentLighting = () => api.get('/sentiment/lighting');
export const fetchHeatmap = () => api.get('/heatmap');
export const fetchTilePreference = () => api.get('/analytics/tile-preference');
export const fetchConversion = () => api.get('/analytics/conversion');
export const fetchInsights = (count = 10) => api.get(`/insights?limit=${count}`);
export const exportReport = () => `${API_BASE}/reports/export`;

export default api;
