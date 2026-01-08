import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
    Play, Layout, Settings, Activity, CheckCircle, XCircle, 
    Clock, AlertTriangle, Plus, Terminal, Loader2, Zap, ArrowRight, Layers
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({ total: 0, passing: 0, failing: 0, successRate: 0 });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Track which specific project is currently "spinning" (running a test)
  const [runningProjectId, setRunningProjectId] = useState(null);

  // --- DATA FETCHING ---
  const fetchDashboardData = useCallback(async (isBackgroundRefresh = false) => {
      if (!isBackgroundRefresh) setLoading(true);
      try {
          // Parallel Fetch for speed
          const [pRes, aRes] = await Promise.all([
              axios.get("http://localhost:5000/api/projects"),
              axios.get("http://localhost:5000/api/analytics")
          ]);

          const projectData = pRes.data;
          const reportData = aRes.data.recentReports || [];

          // 1. Map "Last Run" status dynamically from Analytics to Projects
          // (In case the projects API doesn't return the absolute latest status immediately)
          const enrichedProjects = projectData.map(p => {
              const lastReport = reportData.find(r => String(r.projectId) === String(p.id));
              return { ...p, lastRun: lastReport || p.lastRun || null };
          });

          setProjects(enrichedProjects);
          setRecentActivity(reportData);

          // 2. Calculate Stats
          let pass = 0, fail = 0;
          enrichedProjects.forEach(p => {
              if (p.lastRun?.status === 'Pass') pass++;
              else if (p.lastRun?.status === 'Fail' || p.lastRun?.status === 'Error') fail++;
          });
          
          const totalActive = pass + fail;
          const rate = totalActive > 0 ? Math.round((pass / totalActive) * 100) : 0;

          setStats({ total: projectData.length, passing: pass, failing: fail, successRate: rate });

      } catch (err) { 
          console.error("Dashboard Sync Error:", err); 
      } finally {
          if (!isBackgroundRefresh) setLoading(false);
      }
  }, []);

  // Initial Load + Auto-Refresh Interval (Every 10 seconds)
  useEffect(() => {
      fetchDashboardData();
      const interval = setInterval(() => fetchDashboardData(true), 10000);
      return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // --- ACTIONS ---
  const handleQuickRun = async (project) => {
      if(!project.configs || project.configs.length === 0) {
          alert("No automation scripts found. Please configure a script in the Workspace first.");
          return;
      }
      
      const script = project.configs[0]; // Default to first script
      
      // UI State Update
      setRunningProjectId(project.id);

      try {
          await axios.post("http://localhost:5000/api/run-test", {
              projectId: project.id,
              tool: script.tool,
              scriptPath: script.path,
              isHeaded: false
          });
          
          // Optimistic UI update or wait for next poll
          setTimeout(() => fetchDashboardData(true), 2000); 

      } catch(e) { 
          alert("Failed to trigger execution. Check backend console.");
      } finally {
          // Keep spinner for a moment so user sees interaction
          setTimeout(() => setRunningProjectId(null), 1000);
      }
  };

  // --- RENDERING HELPERS ---
  const formatDate = (dateStr) => {
      if (!dateStr) return "Never executed";
      const date = new Date(dateStr);
      const now = new Date();
      const diffMins = Math.floor((now - date) / 60000);
      
      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins} mins ago`;
      if (diffMins < 1440) return `${Math.floor(diffMins/60)} hours ago`;
      return date.toLocaleDateString();
  };

  if (loading) return <div className="h-screen flex items-center justify-center text-slate-400 gap-2"><Loader2 className="animate-spin"/> Loading Dashboard...</div>;

  return (
    <div className="p-8 min-h-screen bg-slate-50 dark:bg-[#0f111a] text-slate-800 dark:text-slate-200 font-sans animate-fade-in">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                    <Layout className="text-indigo-500"/> Project Command Center
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1 ml-1">Overview of your automation suite health and performance.</p>
            </div>
            <button 
                onClick={() => navigate('/workspace')} 
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-0.5 active:scale-95"
            >
                <Plus size={18} /> New Project
            </button>
        </div>

        {/* 1. STATS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="bg-white dark:bg-[#151521] p-5 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm flex items-center justify-between group hover:border-indigo-500/30 transition">
                <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Projects</p>
                    <h3 className="text-3xl font-black text-slate-800 dark:text-white">{stats.total}</h3>
                </div>
                <div className="p-3 bg-slate-100 dark:bg-white/5 rounded-xl group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 transition">
                    <Layers size={24} className="text-slate-400 group-hover:text-indigo-500"/>
                </div>
            </div>

            <div className="bg-white dark:bg-[#151521] p-5 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm flex items-center justify-between group hover:border-emerald-500/30 transition">
                <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Passing</p>
                    <h3 className="text-3xl font-black text-slate-800 dark:text-white">{stats.passing}</h3>
                </div>
                <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl">
                    <CheckCircle size={24} className="text-emerald-500"/>
                </div>
            </div>

            <div className="bg-white dark:bg-[#151521] p-5 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm flex items-center justify-between group hover:border-red-500/30 transition">
                <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Failing</p>
                    <h3 className="text-3xl font-black text-slate-800 dark:text-white">{stats.failing}</h3>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-500/10 rounded-xl">
                    <AlertTriangle size={24} className="text-red-500"/>
                </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-5 rounded-2xl shadow-lg text-white flex items-center justify-between">
                <div>
                    <p className="text-xs font-bold text-indigo-200 uppercase tracking-wider mb-1">Success Rate</p>
                    <h3 className="text-3xl font-black">{stats.successRate}%</h3>
                </div>
                <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                    <Activity size={24} className="text-white"/>
                </div>
            </div>
        </div>

        {/* 2. MAIN CONTENT SPLIT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* LEFT: PROJECT CARDS */}
            <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center gap-2 mb-2">
                    <Terminal size={18} className="text-slate-500"/>
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white">Active Projects</h2>
                </div>

                {projects.length === 0 ? (
                    <div className="bg-white dark:bg-[#151521] p-10 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center flex flex-col items-center">
                        <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-full mb-4"><Layers size={32} className="text-slate-400"/></div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">No Projects Found</h3>
                        <p className="text-slate-500 max-w-sm mb-6">Create your first automation project to start tracking executions and managing scripts.</p>
                        <button onClick={() => navigate('/workspace')} className="text-indigo-600 font-bold flex items-center gap-2 hover:underline">Create Project <ArrowRight size={16}/></button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {projects.map((p) => (
                            <div key={p.id} className="bg-white dark:bg-[#151521] p-5 rounded-2xl border border-slate-200 dark:border-white/5 hover:shadow-lg hover:border-indigo-500/30 transition duration-300 flex flex-col">
                                
                                {/* Top Row: Name & Badge */}
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate w-40">{p.name}</h3>
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{p.type || "Web"} • {p.client || "Internal"}</p>
                                    </div>
                                    <div className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 border ${
                                        !p.lastRun ? 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500' :
                                        p.lastRun.status === 'Pass' ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400' :
                                        'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400'
                                    }`}>
                                        {!p.lastRun ? <Clock size={10}/> : p.lastRun.status === 'Pass' ? <CheckCircle size={10}/> : <XCircle size={10}/>}
                                        {p.lastRun ? p.lastRun.status.toUpperCase() : 'PENDING'}
                                    </div>
                                </div>

                                {/* Config Info */}
                                <div className="flex-1 bg-slate-50 dark:bg-black/20 rounded-xl p-3 mb-5 border border-slate-100 dark:border-white/5">
                                    <div className="flex justify-between items-center text-xs mb-2">
                                        <span className="text-slate-500">Configured Script</span>
                                        <span className="font-mono font-bold text-indigo-500">{p.configs?.length > 0 ? p.configs[0].tool : "None"}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500">Last Execution</span>
                                        <span className="text-slate-700 dark:text-slate-300 font-medium">{p.lastRun ? formatDate(p.lastRun.date) : "N/A"}</span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3 mt-auto">
                                    <button 
                                        onClick={() => handleQuickRun(p)} 
                                        disabled={runningProjectId === p.id}
                                        className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                                            runningProjectId === p.id 
                                            ? "bg-slate-100 dark:bg-white/10 text-slate-400 cursor-wait"
                                            : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/20 hover:-translate-y-0.5 active:translate-y-0"
                                        }`}
                                    >
                                        {runningProjectId === p.id ? <Loader2 size={14} className="animate-spin"/> : <Zap size={14} fill="currentColor"/>}
                                        {runningProjectId === p.id ? "Running..." : "Run Test"}
                                    </button>
                                    <button 
                                        onClick={() => navigate('/workspace')} 
                                        className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-500 hover:text-indigo-600 transition"
                                        title="Configure Project"
                                    >
                                        <Settings size={16}/>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* RIGHT: ACTIVITY FEED */}
            <div>
                <div className="flex items-center gap-2 mb-4">
                    <Activity size={18} className="text-slate-500"/>
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white">Recent Activity</h2>
                </div>
                
                <div className="bg-white dark:bg-[#151521] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm overflow-hidden flex flex-col h-[500px]">
                    <div className="p-4 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02]">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Execution Log</p>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                        {recentActivity.length === 0 ? (
                             <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                                <Clock size={24} className="opacity-20"/>
                                <p className="text-xs">No logs available yet</p>
                             </div>
                        ) : (
                            recentActivity.map((log, idx) => (
                                <div key={idx} className="p-3 mb-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent hover:border-slate-100 dark:hover:border-white/5 transition flex items-start gap-3 group">
                                    <div className={`mt-1 p-1.5 rounded-full flex-shrink-0 ${
                                        log.status === 'Pass' ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400'
                                    }`}>
                                        {log.status === 'Pass' ? <CheckCircle size={12}/> : <AlertTriangle size={12}/>}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate pr-2">{log.projectId || "Unknown Project"}</h4>
                                            <span className="text-[10px] text-slate-400 whitespace-nowrap">{formatDate(log.date)}</span>
                                        </div>
                                        <p className="text-xs text-slate-500 truncate mt-0.5">{log.tool} Execution • {log.status}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

        </div>
    </div>
  );
}