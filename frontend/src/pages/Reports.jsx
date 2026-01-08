import { useState, useEffect } from "react";
import axios from "axios";
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
    PieChart, Pie, Cell 
} from 'recharts';
import { FileText, CheckCircle, XCircle, X, Terminal, Copy, RefreshCw } from "lucide-react";

export default function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
      fetchAnalytics();
  }, []);

  const fetchAnalytics = async (isManualRefresh = false) => {
      if (isManualRefresh) setIsRefreshing(true);
      try {
          const res = await axios.get(`http://127.0.0.1:5000/api/analytics?t=${Date.now()}`);
          setData(res.data);
          processChartData(res.data.recentReports);
      } catch (err) {
          console.error("Failed to load analytics", err);
      } finally {
          setLoading(false);
          setIsRefreshing(false);
      }
  };

  // --- FIXED: Chart Data Processing with Safe Date Fallback ---
  const processChartData = (reports) => {
    const last7Days = [];
    // 1. Generate last 7 days labels
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0]; // Format: YYYY-MM-DD
        last7Days.push({ date: dateStr, Pass: 0, Fail: 0 });
    }

    // 2. Populate data safely
    reports.forEach(r => {
        let dateStr = null;

        // Try to find a valid date from 'date' field or 'id' timestamp
        if (r.date && !isNaN(new Date(r.date).getTime())) {
             dateStr = r.date.split('T')[0];
        } else if (r.id && !isNaN(new Date(r.id).getTime())) {
             dateStr = new Date(r.id).toISOString().split('T')[0];
        }

        if (dateStr) {
            const dayEntry = last7Days.find(d => d.date === dateStr);
            if (dayEntry) {
                if (r.status === 'Pass') dayEntry.Pass += 1;
                else dayEntry.Fail += 1;
            }
        }
    });
    setChartData(last7Days);
  };

  // --- HELPER: Smart Date Formatter ---
  const formatDate = (r) => {
      if (r.date && !isNaN(new Date(r.date).getTime())) return new Date(r.date).toLocaleString();
      if (r.id && !isNaN(new Date(r.id).getTime())) return new Date(r.id).toLocaleString(); // Fallback to ID
      return "Unknown Date";
  };

  // --- HELPER: Smart Name Formatter ---
  const formatName = (r) => {
      return r.projectId || r.project || r.name || "Unnamed Test";
  };

  if (loading) return <div className="h-screen flex items-center justify-center text-slate-500">Loading Reports...</div>;
  
  if (!data) return (
    <div className="h-screen flex flex-col gap-4 items-center justify-center text-red-500">
        <p>Backend not responding.</p>
        <button onClick={() => fetchAnalytics(true)} className="px-4 py-2 bg-slate-200 rounded text-slate-700 hover:bg-slate-300">Retry Connection</button>
    </div>
  );

  return (
    <div className="p-8 min-h-screen bg-slate-50 dark:bg-[#0f111a] text-slate-800 dark:text-slate-200 font-sans animate-fade-in relative">
        
        {/* HEADER */}
        <div className="flex justify-between items-end mb-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Analytics & Reports</h1>
                <p className="text-slate-500 dark:text-slate-400">Live data from your execution history</p>
            </div>
            
            <button 
                onClick={() => fetchAnalytics(true)} 
                disabled={isRefreshing}
                className="p-3 bg-white dark:bg-[#1E1E2D] border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-sm text-slate-600 dark:text-slate-300 disabled:opacity-50"
                title="Refresh Data"
            >
                <RefreshCw size={20} className={`${isRefreshing ? "animate-spin" : ""}`} />
            </button>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white dark:bg-[#151521] border border-slate-200 dark:border-slate-800 rounded-xl p-6 border-l-4 border-l-emerald-500 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Pass Rate</p>
                <h3 className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{data.summary.total > 0 ? Math.round((data.summary.passed / data.summary.total) * 100) : 0}%</h3>
            </div>
            <div className="bg-white dark:bg-[#151521] border border-slate-200 dark:border-slate-800 rounded-xl p-6 border-l-4 border-l-red-500 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Total Failures</p>
                <h3 className="text-3xl font-black text-red-600 dark:text-red-400">{data.summary.failed}</h3>
            </div>
            <div className="bg-white dark:bg-[#151521] border border-slate-200 dark:border-slate-800 rounded-xl p-6 border-l-4 border-l-blue-500 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Total Executions</p>
                <h3 className="text-3xl font-black text-blue-600 dark:text-blue-400">{data.summary.total}</h3>
            </div>
            <div className="bg-white dark:bg-[#151521] border border-slate-200 dark:border-slate-800 rounded-xl p-6 border-l-4 border-l-amber-500 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Passed Runs</p>
                <h3 className="text-3xl font-black text-amber-600 dark:text-amber-400">{data.summary.passed}</h3>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* CHART */}
            <div className="bg-white dark:bg-[#151521] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                <h3 className="font-bold mb-6 text-slate-800 dark:text-white">Execution Stability (Last 7 Days)</h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false}/>
                            <XAxis 
                                dataKey="date" 
                                stroke="#64748b" 
                                fontSize={10} 
                                tickLine={false} 
                                axisLine={false} 
                                tickFormatter={(val) => val.slice(5)} // Shows MM-DD
                            />
                            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false}/>
                            <Tooltip contentStyle={{backgroundColor: '#1e293b', border:'none', borderRadius:'8px', color:'#fff'}}/>
                            <Bar dataKey="Pass" stackId="a" fill="#10b981" radius={[0,0,4,4]} barSize={30} />
                            <Bar dataKey="Fail" stackId="a" fill="#ef4444" radius={[4,4,0,0]} barSize={30} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* FAILURE DISTRIBUTION */}
            <div className="bg-white dark:bg-[#151521] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col">
                <h3 className="font-bold mb-2 text-slate-800 dark:text-white">Failure Distribution</h3>
                {data.summary.failed > 0 || data.summary.passed > 0 ? (
                    <div className="flex-1 flex items-center">
                        <div className="w-1/2 h-64">
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie data={[{ name: 'Failures', value: data.summary.failed }, { name: 'Passes', value: data.summary.passed }]} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                                        <Cell fill="#ef4444" />
                                        <Cell fill="#10b981" />
                                    </Pie>
                                    <Tooltip contentStyle={{backgroundColor: '#1e293b', borderRadius:'8px', color:'#fff', border:'none'}}/>
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="w-1/2 space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                <div className="text-sm">
                                    <span className="font-bold block text-slate-700 dark:text-white">{data.summary.failed} Failed</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                                <div className="text-sm">
                                    <span className="font-bold block text-slate-700 dark:text-white">{data.summary.passed} Passed</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-400">
                        <p>No test data available.</p>
                    </div>
                )}
            </div>
        </div>

        {/* RECENT REPORTS TABLE */}
        <div className="bg-white dark:bg-[#151521] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                <h3 className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2"><FileText size={18}/> Recent Execution Logs</h3>
            </div>
            <table className="w-full text-left text-sm">
                <thead className="text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <tr><th className="p-4">Report Name</th><th className="p-4">Date</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {data.recentReports.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                            <td className="p-4 font-bold flex items-center gap-2 text-slate-800 dark:text-white">
                                <FileText size={16} className="text-indigo-500"/> {formatName(r)}
                            </td>
                            <td className="p-4 text-slate-500">{formatDate(r)}</td>
                            <td className="p-4">
                                <span className={`flex items-center gap-1 font-bold ${r.status==='Pass'?'text-emerald-500':'text-red-500'}`}>
                                    {r.status==='Pass'?<CheckCircle size={14}/>:<XCircle size={14}/>} {r.status}
                                </span>
                            </td>
                            <td className="p-4 text-right">
                                <button 
                                    onClick={() => setSelectedLog(r)} 
                                    className="text-indigo-500 hover:underline font-bold text-xs"
                                >
                                    View Log
                                </button>
                            </td>
                        </tr>
                    ))}
                    {data.recentReports.length === 0 && (
                        <tr><td colSpan="4" className="p-6 text-center text-slate-500">No reports found. Run a test to see data here.</td></tr>
                    )}
                </tbody>
            </table>
        </div>

        {/* LOG VIEWER MODAL */}
        {selectedLog && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white dark:bg-[#1E1E2D] w-[800px] h-[500px] rounded-2xl shadow-2xl border border-slate-200 dark:border-white/10 flex flex-col overflow-hidden">
                    <div className="h-14 px-6 border-b border-slate-200 dark:border-white/10 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                        <div className="flex items-center gap-3">
                            <Terminal size={18} className="text-slate-500"/>
                            <div>
                                <h3 className="font-bold text-slate-800 dark:text-white text-sm">{formatName(selectedLog)}</h3>
                                <p className="text-[10px] text-slate-500">{formatDate(selectedLog)}</p>
                            </div>
                        </div>
                        <button onClick={() => setSelectedLog(null)} className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg transition">
                            <X size={20} className="text-slate-500"/>
                        </button>
                    </div>
                    <div className="flex-1 overflow-auto p-4 bg-[#1e1e1e] text-slate-300 font-mono text-xs custom-scrollbar">
                        {selectedLog.logs && selectedLog.logs.length > 0 ? (
                            selectedLog.logs.map((line, i) => (
                                <div key={i} className={`whitespace-pre-wrap break-all py-0.5 border-b border-white/5 ${
                                    (line && (line.includes('[ERROR]') || line.includes('Fail'))) ? 'text-red-400 bg-red-900/10' : 
                                    (line && line.includes('Pass')) ? 'text-emerald-400' : ''
                                }`}>
                                    <span className="text-slate-600 mr-3 select-none">{i+1}</span>
                                    {line || ""}
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-600">
                                <p>No logs available for this run.</p>
                            </div>
                        )}
                    </div>
                    <div className="h-12 px-6 border-t border-slate-200 dark:border-white/10 flex justify-end items-center bg-slate-50 dark:bg-slate-900/50">
                        <button 
                            onClick={() => {navigator.clipboard.writeText(selectedLog.logs?.join('\n')); alert('Copied!');}} 
                            className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                        >
                            <Copy size={14}/> Copy Logs
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
}