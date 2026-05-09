import { useState, useEffect } from 'react';
import axios from 'axios';
import { Upload, BarChart3, MessageSquare, AlertTriangle, Activity, Database, CheckCircle } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const API_BASE = 'http://localhost:8000/api';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [summary, setSummary] = useState({ total_comments: 0, critical_complaints: 0 });
  const [sentimentData, setSentimentData] = useState([]);
  const [topicData, setTopicData] = useState([]);
  const [comments, setComments] = useState([]);
  const [uploadStatus, setUploadStatus] = useState('');

  const fetchData = async () => {
    try {
      const sumRes = await axios.get(`${API_BASE}/analytics/summary`);
      setSummary(sumRes.data);

      const sentRes = await axios.get(`${API_BASE}/analytics/sentiment`);
      setSentimentData(sentRes.data);

      const topRes = await axios.get(`${API_BASE}/analytics/topics`);
      setTopicData(topRes.data);

      const commRes = await axios.get(`${API_BASE}/comments`);
      setComments(commRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Polling for MVP
    return () => clearInterval(interval);
  }, []);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadStatus('Uploading...');
    try {
      await axios.post(`${API_BASE}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadStatus('Upload successful! Processing in background...');
      setTimeout(() => setUploadStatus(''), 5000);
    } catch (error) {
      console.error("Upload failed", error);
      setUploadStatus('Upload failed. Please try again.');
    }
  };

  const getSentimentColor = (sentiment) => {
    const colors = {
      'Very Positive': '#10b981',
      'Positive': '#34d399',
      'Neutral': '#9ca3af',
      'Negative': '#f87171',
      'Very Negative': '#ef4444'
    };
    return colors[sentiment] || '#9ca3af';
  };

  const pieChartData = {
    labels: sentimentData.map(d => d.sentiment),
    datasets: [
      {
        data: sentimentData.map(d => d.count),
        backgroundColor: sentimentData.map(d => getSentimentColor(d.sentiment)),
        borderWidth: 0,
      },
    ],
  };

  const barChartData = {
    labels: topicData.slice(0, 8).map(d => d.topic),
    datasets: [
      {
        label: 'Comments Volume',
        data: topicData.slice(0, 8).map(d => d.count),
        backgroundColor: '#00f3ff',
        borderRadius: 4,
      },
    ],
  };

  return (
    <div className="flex h-screen bg-soc-bg text-gray-200 overflow-hidden font-sans">
      {/* Sidebar */}
      <div className="w-64 bg-soc-card border-r border-soc-border flex flex-col">
        <div className="p-6 border-b border-soc-border">
          <h1 className="text-xl font-bold flex items-center gap-2 text-neon-blue">
            <Activity className="w-6 h-6" />
            VoxPopuli SOC
          </h1>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">E-Consultation Analyzer</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-neon-blue/10 text-neon-blue' : 'hover:bg-soc-border text-gray-400'}`}
          >
            <BarChart3 className="w-5 h-5" />
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('comments')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'comments' ? 'bg-neon-blue/10 text-neon-blue' : 'hover:bg-soc-border text-gray-400'}`}
          >
            <MessageSquare className="w-5 h-5" />
            Feedback Log
          </button>
          <button 
            onClick={() => setActiveTab('ingestion')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'ingestion' ? 'bg-neon-blue/10 text-neon-blue' : 'hover:bg-soc-border text-gray-400'}`}
          >
            <Database className="w-5 h-5" />
            Data Ingestion
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-soc-card/50 border-b border-soc-border flex items-center px-8 justify-between">
          <h2 className="text-lg font-semibold capitalize">{activeTab.replace('-', ' ')}</h2>
          <div className="flex items-center gap-4">
            <span className="flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-neon-blue opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-neon-blue"></span>
            </span>
            <span className="text-sm text-gray-400">System Online</span>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-8">
          
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-soc-card p-6 rounded-xl border border-soc-border shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Total Comments</p>
                      <h3 className="text-3xl font-bold mt-1 text-white">{summary.total_comments}</h3>
                    </div>
                    <div className="p-3 bg-neon-blue/10 rounded-lg text-neon-blue">
                      <MessageSquare className="w-6 h-6" />
                    </div>
                  </div>
                </div>
                <div className="bg-soc-card p-6 rounded-xl border border-soc-border shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Critical Complaints</p>
                      <h3 className="text-3xl font-bold mt-1 text-red-500">{summary.critical_complaints}</h3>
                    </div>
                    <div className="p-3 bg-red-500/10 rounded-lg text-red-500">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                  </div>
                </div>
                <div className="bg-soc-card p-6 rounded-xl border border-soc-border shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Processing Status</p>
                      <h3 className="text-xl font-bold mt-1 text-emerald-400">Optimal</h3>
                    </div>
                    <div className="p-3 bg-emerald-400/10 rounded-lg text-emerald-400">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-soc-card p-6 rounded-xl border border-soc-border shadow-lg">
                  <h3 className="text-lg font-semibold mb-4 text-gray-300">Sentiment Distribution</h3>
                  <div className="h-64 flex items-center justify-center">
                    {sentimentData.length > 0 ? (
                      <Pie data={pieChartData} options={{ maintainAspectRatio: false }} />
                    ) : (
                      <p className="text-gray-500">No data available</p>
                    )}
                  </div>
                </div>
                <div className="bg-soc-card p-6 rounded-xl border border-soc-border shadow-lg">
                  <h3 className="text-lg font-semibold mb-4 text-gray-300">Trending Topics</h3>
                  <div className="h-64">
                    {topicData.length > 0 ? (
                      <Bar 
                        data={barChartData} 
                        options={{ 
                          maintainAspectRatio: false,
                          scales: {
                            y: { grid: { color: '#232336' }, ticks: { color: '#9ca3af' } },
                            x: { grid: { display: false }, ticks: { color: '#9ca3af' } }
                          },
                          plugins: { legend: { display: false } }
                        }} 
                      />
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <p className="text-gray-500">No data available</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'comments' && (
            <div className="bg-soc-card rounded-xl border border-soc-border shadow-lg overflow-hidden">
              <div className="p-6 border-b border-soc-border flex justify-between items-center">
                <h3 className="text-lg font-semibold">Processed Feedback Log</h3>
                <span className="text-sm text-gray-400">Showing latest records</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-soc-border/50 text-gray-400">
                    <tr>
                      <th className="px-6 py-4 font-medium">Date / Dept</th>
                      <th className="px-6 py-4 font-medium">Comment</th>
                      <th className="px-6 py-4 font-medium">Sentiment</th>
                      <th className="px-6 py-4 font-medium">Type</th>
                      <th className="px-6 py-4 font-medium">Topics</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-soc-border">
                    {comments.map((comment) => (
                      <tr key={comment.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-gray-300">{comment.date || 'N/A'}</div>
                          <div className="text-gray-500 text-xs mt-1">{comment.department}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="line-clamp-2 text-gray-300 max-w-md">{comment.comment_text}</div>
                          {comment.analysis?.key_phrase && (
                            <div className="mt-1 text-xs text-neon-blue">Actionable: {comment.analysis.key_phrase}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 rounded text-xs font-medium" style={{ backgroundColor: `${getSentimentColor(comment.analysis?.sentiment)}20`, color: getSentimentColor(comment.analysis?.sentiment) }}>
                            {comment.analysis?.sentiment || 'Pending'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            comment.analysis?.severity === 'Critical' ? 'bg-red-500/20 text-red-500' :
                            comment.analysis?.severity === 'High' ? 'bg-orange-500/20 text-orange-500' :
                            'bg-gray-500/20 text-gray-400'
                          }`}>
                            {comment.analysis?.type || 'Pending'} 
                            {comment.analysis?.severity && comment.analysis.severity !== 'N/A' && ` (${comment.analysis.severity})`}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {comment.analysis?.topics?.map((topic, i) => (
                              <span key={i} className="bg-soc-border px-2 py-1 rounded text-xs text-gray-300">
                                {topic}
                              </span>
                            )) || <span className="text-gray-500">...</span>}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {comments.length === 0 && (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                          No comments processed yet. Upload a batch to begin.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'ingestion' && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-soc-card p-8 rounded-xl border border-soc-border shadow-lg text-center">
                <div className="w-20 h-20 bg-neon-blue/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Upload className="w-10 h-10 text-neon-blue" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Data Ingestion Engine</h2>
                <p className="text-gray-400 mb-8">Upload e-consultation exports (CSV) for batch processing through the Gemini AI pipeline.</p>
                
                <div className="relative group">
                  <input 
                    type="file" 
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="border-2 border-dashed border-soc-border rounded-xl p-8 group-hover:border-neon-blue transition-colors bg-soc-bg">
                    <p className="text-gray-300 font-medium">Click or drag CSV file here</p>
                    <p className="text-gray-500 text-sm mt-2">Required columns: comment_text, date, department</p>
                  </div>
                </div>

                {uploadStatus && (
                  <div className={`mt-6 p-4 rounded-lg ${uploadStatus.includes('failed') ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-neon-blue/10 text-neon-blue border border-neon-blue/20'}`}>
                    {uploadStatus}
                  </div>
                )}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default App;
