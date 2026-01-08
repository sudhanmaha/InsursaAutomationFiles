import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // <--- 1. Import useNavigate
import { 
  Play, Plus, Upload, Calendar, Clock, CheckCircle, 
  XCircle, Zap, Activity, Loader2
} from "lucide-react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';

// --- COMPONENTS ---

const CompactStatCard = ({ title, value, subtext, icon: Icon, color }) => (
  <div className="bg-white dark:bg-[#151521] border border-slate-200 dark:border-white/5 rounded-xl p-4 shadow-sm flex items-center justify-between hover:border-indigo-500/50 transition-colors">
    <div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">{title}</p>
      <div className="flex items-baseline gap-2">
        <h3 className="text-2xl font-black text-slate-800 dark:text-white">{value}</h3>
        <span className={`text-[10px] font-bold ${color}`}>{subtext}</span>
      </div>
    </div>
    <div className={`p-2.5 rounded-lg bg-slate-50 dark:bg-white/5 ${color.replace('text-', 'text-opacity-80 ')}`}>
      <Icon size={20} className={color} />
    </div>
  </div>
);

// 2. Add 'onClick' prop to the button component
const CompactAction = ({ icon: Icon, label, onClick }) => (
  <button 
    onClick={onClick} 
    className="flex items-center justify-center gap-2 p-3 rounded-lg bg-white dark:bg-[#151521] border border-slate-200 dark:border-white/5 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all group shadow-sm text-xs font-bold text-slate-600 dark:text-slate-300"
  >
    <Icon size={14} className="text-slate-400 group-hover:text-indigo-500 transition-colors" />
    {label}
  </button>
);

export default function HomeDashboard() {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); // <--- 3. Initialize hook
  
  // --- DYNAMIC STATE ---
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeRuns: 0,
    testsToday: 0,
    passRate: 0,
    avgDuration: "0m 0s"
  });

  const [trendData, setTrendData] = useState([]);
  const [failureData, setFailureData] = useState([]);

  // --- API CALL ---
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const projectRes = await axios.get("http://localhost:5000/api/projects");
      const projects = projectRes.data;

      // Stats Logic...
      const totalProjects = projects.length;
      const passedProjects = projects.filter(p => p.lastRun?.status === 'Pass').length;
      const passRate = totalProjects > 0 ? Math.round((passedProjects / totalProjects) * 100) : 0;
      
      setStats({
        totalProjects,
        activeRuns: projects.filter(p => p.status === 'Running').length, 
        testsToday: 124, 
        passRate,
        avgDuration: "2m 15s" 
      });

      // Chart Data...
      setTrendData([
        { day: 'Mon', api: 12, ui: 5 },
        { day: 'Tue', api: 18, ui: 8 },
        { day: 'Wed', api: 20, ui: 10 },
        { day: 'Thu', api: 25, ui: 15 },
        { day: 'Fri', api: 30, ui: 20 },
        { day: 'Sat', api: 10, ui: 5 },
        { day: 'Sun', api: 5, ui: 2 },
      ]);

      setFailureData([
        { name: 'Assertion', value: 5, color: '#F87171' }, 
        { name: 'Timeout', value: 3, color: '#FBBF24' }, 
        { name: 'Element', value: 2, color: '#A78BFA' }, 
      ]);

      setLoading(false);

    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center text-slate-500 gap-2">
        <Loader2 className="animate-spin" size={24} /> Loading Dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in max-w-[1600px] mx-auto">
      
      {/* 1. COMPACT HEADER */}
      <div className="flex justify-between items-center py-1">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            System Operational
        </div>
      </div>

      {/* 2. DYNAMIC STATS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <CompactStatCard 
          title="Total Projects" 
          value={stats.totalProjects} 
          subtext={`${stats.activeRuns} Active`} 
          icon={Zap} color="text-indigo-500" 
        />
        <CompactStatCard 
          title="Tests Today" 
          value={stats.testsToday} 
          subtext="+12%" 
          icon={Activity} color="text-purple-500" 
        />
        <CompactStatCard 
          title="Passing Rate" 
          value={`${stats.passRate}%`} 
          subtext="Target 95%" 
          icon={CheckCircle} color={stats.passRate > 80 ? "text-emerald-500" : "text-red-500"} 
        />
        <CompactStatCard 
          title="Avg Duration" 
          value={stats.avgDuration} 
          subtext="-30s" 
          icon={Clock} color="text-orange-500" 
        />
      </div>

      {/* 3. DYNAMIC CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Trend Graph */}
        <div className="lg:col-span-2 bg-white dark:bg-[#151521] border border-slate-200 dark:border-white/5 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <Activity size={14} className="text-indigo-500"/> Execution Trend
            </h3>
            <select className="bg-slate-50 dark:bg-white/5 border-none text-[10px] rounded px-2 py-1 text-slate-500 font-bold outline-none cursor-pointer hover:bg-slate-100">
              <option>7 Days</option>
              <option>30 Days</option>
            </select>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} vertical={false} />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '6px', color: '#fff', fontSize: '12px', padding: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Line type="monotone" dataKey="api" stroke="#818cf8" strokeWidth={2} dot={{r:3, fill:'#818cf8'}} activeDot={{r:5}} />
                <Line type="monotone" dataKey="ui" stroke="#34d399" strokeWidth={2} dot={{r:3, fill:'#34d399'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Failure Donut */}
        <div className="bg-white dark:bg-[#151521] border border-slate-200 dark:border-white/5 rounded-xl p-4 shadow-sm flex flex-col">
          <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-2">
            <XCircle size={14} className="text-red-500"/> Failures Analysis
          </h3>
          <div className="flex-1 flex items-center justify-between gap-2">
             <div className="h-[140px] w-[140px] relative">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={failureData}
                     cx="50%" cy="50%"
                     innerRadius={45} outerRadius={60}
                     paddingAngle={5}
                     dataKey="value" stroke="none"
                   >
                     {failureData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={entry.color} />
                     ))}
                   </Pie>
                   <Tooltip />
                 </PieChart>
               </ResponsiveContainer>
               <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                   <span className="text-xl font-bold text-slate-800 dark:text-white">
                     {failureData.reduce((acc, curr) => acc + curr.value, 0)}
                   </span>
               </div>
             </div>
             <div className="flex-1 space-y-2 pl-2 border-l border-slate-100 dark:border-white/5">
               {failureData.map((item, i) => (
                  <div key={i} className="flex flex-col">
                    <div className="flex items-center gap-1.5 mb-0.5">
                       <div className="w-1.5 h-1.5 rounded-full" style={{backgroundColor: item.color}}></div>
                       <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{item.name}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-white pl-3">{item.value}</span>
                  </div>
               ))}
             </div>
          </div>
        </div>
      </div>

      {/* 4. COMPACT ACTIONS - NOW FUNCTIONAL */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Redirects to Workspace (where the 'New Project' modal is) */}
        <CompactAction 
          icon={Plus} 
          label="New Project" 
          onClick={() => navigate('/workspace')} 
        />
        
        {/* Redirects to Workspace (to run scripts) */}
        <CompactAction 
          icon={Play} 
          label="Run Smoke" 
          onClick={() => navigate('/workspace')} 
        />
        
        {/* Redirects to Test Data page */}
        <CompactAction 
          icon={Upload} 
          label="Import Data" 
          onClick={() => navigate('/datacenter')} 
        />
        
        {/* Redirects to Scheduler page */}
        <CompactAction 
          icon={Calendar} 
          label="Schedule" 
          onClick={() => navigate('/scheduler')} 
        />
      </div>

    </div>
  );
}