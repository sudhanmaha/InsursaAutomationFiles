import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, 
  Plus, Trash2, X, Loader2, FileCode, Layers, RefreshCw, Edit2, 
  Check, Zap, CalendarDays
} from 'lucide-react';

/* --- HELPER FUNCTIONS --- */
const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();
const formatDate = (date) => date.toISOString().split('T')[0];

export default function Scheduler() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [schedules, setSchedules] = useState([]);
  const [projects, setProjects] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    projectId: "",
    configId: "", 
    date: formatDate(new Date()),
    endDate: "",
    time: "09:00",
    frequency: "Once"
  });

  const API_BASE = "http://localhost:5000/api";

  // --- DATA FETCHING ---
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
      setLoading(true);
      try {
        const [pRes, sRes] = await Promise.all([
            axios.get(`${API_BASE}/projects`),
            axios.get(`${API_BASE}/schedules`)
        ]);
        setProjects(pRes.data);
        setSchedules(sRes.data);
      } catch (err) { console.error(err); }
      setLoading(false);
  };

  const selectedProject = projects.find(p => p.id === parseInt(formData.projectId));
  const availableScripts = selectedProject?.configs || [];

  // --- HANDLERS ---
  const handleEditSchedule = (sch) => {
    setEditingId(sch.id);
    setFormData({
        projectId: sch.projectId,
        configId: sch.configId,
        date: sch.date,
        endDate: sch.endDate || "",
        time: sch.time,
        frequency: sch.frequency
    });
    setIsModalOpen(true);
  };

  const handleSaveSchedule = async () => {
    if (!formData.projectId || !formData.configId || !formData.date || !formData.time) {
      alert("Please fill in required fields");
      return;
    }

    try {
      const selectedScript = availableScripts.find(c => c.configId === parseInt(formData.configId));
      const payload = {
        ...formData,
        projectId: parseInt(formData.projectId), // Ensure Number
        configId: parseInt(formData.configId),   // Ensure Number
        endDate: formData.endDate || null,
        title: `${selectedProject.name} - ${selectedScript ? selectedScript.name : 'Script'}`,
        type: selectedScript ? selectedScript.tool : "Web", 
        status: 'Scheduled'
      };

      if (editingId) {
          const res = await axios.put(`${API_BASE}/schedules/${editingId}`, payload);
          setSchedules(schedules.map(s => s.id === editingId ? res.data : s));
      } else {
          const res = await axios.post(`${API_BASE}/schedules`, payload);
          setSchedules([...schedules, res.data]); 
      }
      closeModal();
    } catch (err) { alert("Failed to save schedule"); }
  };

  const handleDeleteSchedule = async (e, id) => {
    e.stopPropagation();
    if (window.confirm("Delete this run?")) {
        await axios.delete(`${API_BASE}/schedules/${id}`);
        setSchedules(schedules.filter(s => s.id !== id));
    }
  };

  const closeModal = () => {
      setIsModalOpen(false);
      setEditingId(null);
      setFormData({ projectId: "", configId: "", date: formatDate(new Date()), endDate: "", time: "09:00", frequency: "Once" });
  };

  // --- CALENDAR RENDER ---
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const renderCalendarDays = () => {
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} className="min-h-[100px] bg-slate-50/50 dark:bg-black/10 border-b border-r border-slate-200 dark:border-white/5"></div>);
    
    for (let d = 1; d <= daysInMonth; d++) {
      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isToday = new Date().toDateString() === new Date(year, month, d).toDateString();

      const daysSchedules = schedules.filter(s => {
         if (dateString < s.date) return false; // Hasn't started yet
         if (s.endDate && dateString > s.endDate) return false; // Ended
         if (s.frequency === 'Once') return s.date === dateString;
         if (s.frequency === 'Daily') return true;
         if (s.frequency === 'Weekly') {
             const [sYear, sMonth, sDay] = s.date.split('-').map(Number);
             const startDateObj = new Date(sYear, sMonth - 1, sDay);
             const currentDateObj = new Date(year, month, d);
             return startDateObj.getDay() === currentDateObj.getDay();
         }
         return false;
      });

      days.push(
        <div key={d} className={`group relative min-h-[100px] border-b border-r border-slate-200 dark:border-white/5 p-2 transition-all hover:bg-white dark:hover:bg-white/5 ${isToday ? 'bg-indigo-50/40 dark:bg-indigo-900/10' : ''}`}>
          <div className="flex justify-between items-start mb-2">
              <span className={`text-sm font-bold w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500'}`}>{d}</span>
              <button onClick={() => { setFormData({...formData, date: dateString}); setIsModalOpen(true); }} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-indigo-600 transition transform hover:scale-110"><Plus size={16} /></button>
          </div>
          <div className="space-y-1.5 overflow-y-auto max-h-[70px] custom-scrollbar pr-1">
            {daysSchedules.map(sch => (
              <div key={sch.id} onClick={() => handleEditSchedule(sch)} className="text-[10px] px-2 py-1 rounded border flex items-center gap-2 cursor-pointer transition hover:shadow-sm hover:-translate-y-0.5 group/item bg-white dark:bg-slate-800 border-l-2 border-l-indigo-500 border-y-slate-100 border-r-slate-100 dark:border-y-white/10 dark:border-r-white/10 shadow-sm">
                <div className="flex-shrink-0 text-indigo-500/70">{sch.frequency !== 'Once' ? <RefreshCw size={10}/> : <Layers size={10}/>}</div>
                <div className="truncate font-semibold text-slate-700 dark:text-slate-200 flex-1"><span className="opacity-75 mr-1 font-normal">{sch.time}</span>{sch.title.split(' - ')[1] || sch.title}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return days;
  };

  // --- LOGIC FIX: Filter for "Active" schedules, not just future start dates ---
  const activeSchedules = schedules.filter(s => {
      if (s.endDate && new Date(s.endDate) < new Date().setHours(0,0,0,0)) return false; // Expired
      if (s.frequency === 'Once' && new Date(s.date) < new Date().setHours(0,0,0,0)) return false; // Past one-time run
      return true;
  });

  if (loading) return <div className="h-full flex items-center justify-center text-slate-400 gap-2"><Loader2 className="animate-spin" /> Loading...</div>;

  return (
    <div className="h-full flex flex-col gap-6 animate-fade-in font-sans">
      <div className="flex justify-between items-center">
        <div><h1 className="text-3xl font-bold text-slate-900 dark:text-white">Scheduler</h1><p className="text-slate-500 dark:text-slate-400">Plan and automate test execution.</p></div>
        <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-0.5 active:scale-95"><Plus size={18} /> Schedule New Run</button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden">
        {/* CALENDAR VIEW */}
        <div className="flex-1 bg-white dark:bg-[#151521] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 flex justify-between items-center border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02]">
             <div className="flex items-center gap-4"><h2 className="text-lg font-bold text-slate-800 dark:text-white w-48">{monthNames[month]} {year}</h2>
               <div className="flex bg-white dark:bg-white/5 rounded-lg p-1 border border-slate-200 dark:border-white/5 shadow-sm">
                 <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="p-1.5 hover:bg-slate-50 dark:hover:bg-white/10 rounded-md text-slate-500"><ChevronLeft size={16} /></button>
                 <button onClick={() => setCurrentDate(new Date())} className="px-3 text-xs font-bold text-slate-600 dark:text-slate-300">Month</button>
                 <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="p-1.5 hover:bg-slate-50 dark:hover:bg-white/10 rounded-md text-slate-500"><ChevronRight size={16} /></button>
               </div>
             </div>
          </div>
          <div className="grid grid-cols-7 bg-slate-50/50 dark:bg-white/[0.02] border-b border-slate-200 dark:border-white/5">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (<div key={day} className="py-3 text-center text-[11px] font-bold text-slate-400 uppercase tracking-wider">{day}</div>))}</div>
          <div className="grid grid-cols-7 flex-1 overflow-y-auto">{renderCalendarDays()}</div>
        </div>

        {/* SIDEBAR QUEUE */}
        <div className="w-full lg:w-80 flex flex-col gap-6">
           <div className="bg-white dark:bg-[#151521] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm p-5 flex-1 overflow-y-auto flex flex-col">
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-100 dark:border-white/5">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg text-indigo-500"><Clock size={18}/></div>
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm">Active Schedules</h3>
              </div>
              <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar">
                 {activeSchedules.map(sch => (
                    <div key={sch.id} onClick={() => handleEditSchedule(sch)} className="group relative p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 hover:border-indigo-500 hover:shadow-md transition-all cursor-pointer">
                       <div className="absolute left-0 top-3 bottom-3 w-1 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-r-full"></div>
                       <div className="flex justify-between items-start pl-3 mb-1">
                           <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{sch.type}</span>
                           <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                               <button onClick={(e) => handleDeleteSchedule(e, sch.id)} className="text-slate-400 hover:text-red-500 transition"><Trash2 size={12}/></button>
                           </div>
                       </div>
                       <h4 className="font-bold text-xs text-slate-700 dark:text-slate-200 mb-2 pl-3 truncate">{sch.title}</h4>
                       <div className="flex items-center gap-2 text-[10px] text-slate-500 pl-3">
                          <div className="flex items-center gap-1 bg-white dark:bg-black/20 px-1.5 py-0.5 rounded border border-slate-100 dark:border-white/5"><CalendarIcon size={10}/> {sch.frequency}</div>
                          <div className="flex items-center gap-1 bg-white dark:bg-black/20 px-1.5 py-0.5 rounded border border-slate-100 dark:border-white/5"><Clock size={10}/> {sch.time}</div>
                       </div>
                    </div>
                 ))}
                 {activeSchedules.length === 0 && <div className="flex flex-col items-center justify-center h-40 text-slate-400 text-xs"><Layers size={32} className="mb-2 opacity-20"/><p>No active schedules</p></div>}
              </div>
           </div>
        </div>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300 p-4">
          <div className="bg-white dark:bg-[#1E1E2D] w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
             
             {/* Modal Header */}
             <div className="px-5 py-3 border-b border-slate-100 dark:border-white/5 flex justify-between items-center bg-slate-50/80 dark:bg-white/[0.02]">
                 <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    {editingId ? <Edit2 size={16} className="text-indigo-500"/> : <Zap size={16} className="text-indigo-500"/>}
                    {editingId ? 'Edit Configuration' : 'Schedule Automation'}
                 </h2>
                 <button onClick={closeModal} className="p-1.5 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full transition text-slate-400 hover:text-slate-600"><X size={16}/></button>
             </div>

             {/* Modal Body */}
             <div className="p-5 space-y-4">
                <div className="space-y-3">
                    <div className="group">
                       <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Target Project</label>
                       <div className="relative">
                           <div className="absolute left-3 top-2.5 text-slate-400"><Layers size={14}/></div>
                           <select value={formData.projectId} onChange={(e) => setFormData({...formData, projectId: e.target.value, configId: ""})} className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition text-xs font-medium text-slate-700 dark:text-white cursor-pointer">
                              <option value="">Select a Project...</option>
                              {projects.map(p => <option key={p.id} value={p.id}>{p.name} ({p.type})</option>)}
                           </select>
                       </div>
                    </div>

                    <div className="group">
                       <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Test Suite / Script</label>
                       <div className="relative">
                           <div className="absolute left-3 top-2.5 text-slate-400"><FileCode size={14}/></div>
                           <select value={formData.configId} onChange={(e) => setFormData({...formData, configId: e.target.value})} disabled={!formData.projectId} className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition text-xs font-medium text-slate-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                              <option value="">{!formData.projectId ? "Select Project First" : "Select a Script..."}</option>
                              {availableScripts.map(c => <option key={c.configId} value={c.configId}>{c.name} ({c.tool})</option>)}
                           </select>
                       </div>
                    </div>
                </div>
                
                <div className="h-px bg-slate-100 dark:bg-white/5"></div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="group">
                       <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Start Date</label>
                       <div className="relative">
                           <div className="absolute left-3 top-2.5 text-slate-400"><CalendarIcon size={14}/></div>
                           <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 outline-none focus:border-indigo-500 transition text-xs font-medium text-slate-700 dark:text-white" />
                       </div>
                   </div>
                   <div className="group">
                       <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Time</label>
                       <div className="relative">
                           <div className="absolute left-3 top-2.5 text-slate-400"><Clock size={14}/></div>
                           <input type="time" value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})} className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 outline-none focus:border-indigo-500 transition text-xs font-medium text-slate-700 dark:text-white" />
                       </div>
                   </div>
                </div>

                <div>
                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 block">Recurrence Pattern</label>
                   <div className="bg-slate-100 dark:bg-black/40 p-1 rounded-xl flex gap-1">
                      {['Once', 'Daily', 'Weekly'].map(freq => (
                         <button key={freq} onClick={() => setFormData({...formData, frequency: freq})} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all duration-200 ${formData.frequency === freq ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>{freq}</button>
                      ))}
                   </div>
                   <div className={`overflow-hidden transition-all duration-300 ease-in-out ${formData.frequency !== 'Once' ? 'max-h-20 opacity-100 mt-3' : 'max-h-0 opacity-0'}`}>
                       <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">End Date (Until)</label>
                       <div className="relative">
                           <div className="absolute left-3 top-2.5 text-slate-400"><CalendarDays size={14}/></div>
                           <input type="date" value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 outline-none focus:border-indigo-500 text-xs font-medium text-slate-700 dark:text-white" />
                       </div>
                   </div>
                </div>
             </div>

             <div className="px-5 py-3 bg-slate-50/50 dark:bg-white/[0.02] border-t border-slate-100 dark:border-white/5 flex gap-3">
                 <button onClick={closeModal} className="flex-1 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10 rounded-xl transition">Cancel</button>
                 <button onClick={handleSaveSchedule} className="flex-1 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-lg shadow-indigo-500/20 transition flex justify-center items-center gap-2">
                     {editingId ? <><Edit2 size={14}/> Update</> : <><Check size={14}/> Confirm</>}
                 </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}