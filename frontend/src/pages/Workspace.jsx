import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { 
    Layout, Database, Play, Square, Save, Trash2, Edit2, 
    Terminal, FileCode, RotateCcw, Clock, CalendarClock, 
    ChevronRight, Search, Plus, Layers, Globe, Server, Smartphone, 
    CheckCircle, XCircle, Download, Copy, FileText, Settings, Monitor,
    ArrowLeft, MoreVertical, FolderOpen, ExternalLink, Zap, RefreshCw
} from "lucide-react";

export default function Workspace() {
    // --- VIEW STATE ---
    const [viewMode, setViewMode] = useState("list"); 
    
    // ✅ File Input Reference for "Browse" button
    const fileInputRef = useRef(null);

    // --- GLOBAL STATE ---
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Filter State
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState("All"); 

    // --- RUNNER STATE ---
    const [logs, setLogs] = useState([]);
    const [isRunning, setIsRunning] = useState(false);
    const [selectedTool, setSelectedTool] = useState("Postman");
    const [scriptPath, setScriptPath] = useState("");
    const [isHeaded, setIsHeaded] = useState(false);
    const logsEndRef = useRef(null);

    // --- TABS & UI ---
    const [activeTab, setActiveTab] = useState("runner");
    const [history, setHistory] = useState([]);
    const [projectSchedules, setProjectSchedules] = useState([]); // For Scheduler Tab
    
    // --- MODALS STATE ---
    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showScriptModal, setShowScriptModal] = useState(false);
    
    // --- FORMS ---
    const [projectForm, setProjectForm] = useState({ name: "", client: "", type: "Web" });
    const [scriptForm, setScriptForm] = useState({ configId: null, name: "", tool: "Postman", path: "" });

    const API_BASE = "http://localhost:5000/api";

    // --- INITIAL LOAD ---
    useEffect(() => { fetchProjects(); }, []);

    const fetchProjects = async () => {
        try {
            const res = await axios.get(`${API_BASE}/projects`);
            setProjects(res.data);
            setLoading(false);
        } catch (e) {
            console.error("Error fetching projects", e);
            setLoading(false);
        }
    };

    // --- POLLING LOGS ---
    useEffect(() => {
        let interval;
        if (isRunning && selectedProject) {
            interval = setInterval(async () => {
                try {
                    const res = await axios.get(`${API_BASE}/test-status/${selectedProject.id}`);
                    setLogs(res.data.logs || []);
                    if (res.data.status === 'stopped') {
                        setIsRunning(false);
                        fetchHistory(selectedProject.id); // Refresh history when done
                    }
                } catch (e) {}
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isRunning, selectedProject]);

    useEffect(() => { logsEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [logs]);

    // --- NAVIGATION ACTIONS ---
    const handleOpenProject = (project) => {
        setSelectedProject(project);
        setLogs([]);
        setIsRunning(false);
        fetchHistory(project.id);
        fetchSchedules(project.id); 
        setScriptPath(""); 
        setViewMode("ide"); 
    };

    const handleBackToDirectory = () => {
        setSelectedProject(null);
        setViewMode("list"); 
    };

    const fetchHistory = (pid) => {
        axios.get(`${API_BASE}/projects/${pid}/history`)
            .then(res => setHistory(res.data))
            .catch(console.error);
    };

    const fetchSchedules = (pid) => {
        axios.get(`${API_BASE}/schedules`)
            .then(res => {
                const relevant = res.data.filter(s => String(s.projectId) === String(pid));
                setProjectSchedules(relevant);
            })
            .catch(console.error);
    };

    // ✅ NEW: Handle File Upload via Browse Button
    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            // Upload to backend/scripts/
            const res = await axios.post(`${API_BASE}/scripts/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            // Auto-fill inputs
            setScriptPath(res.data.filename);
            setScriptForm(prev => ({ ...prev, path: res.data.filename }));
            
            alert("✅ Script uploaded successfully!");
        } catch (error) {
            console.error(error);
            alert("❌ Failed to upload script.");
        }
    };

    // --- RUNNER ACTIONS ---
    const runAutomation = async () => {
        if(!scriptPath) return alert("Please enter a script path");
        setLogs(["Initializing Execution Sequence...", `Target: ${selectedProject.name}`, `Tool: ${selectedTool}`]);
        try {
            await axios.post(`${API_BASE}/clear-logs/${selectedProject.id}`);
            await axios.post(`${API_BASE}/run-test`, {
                projectId: selectedProject.id,
                tool: selectedTool,
                scriptPath: scriptPath,
                isHeaded
            });
            setIsRunning(true);
        } catch (err) { alert("Failed to start"); }
    };

    const stopAutomation = async () => { try { await axios.post(`${API_BASE}/stop-test/${selectedProject.id}`); } catch(e){} };

    const handleCopyLogs = () => {
        navigator.clipboard.writeText(logs.join('\n'));
        alert("Logs copied to clipboard");
    };

    // --- PROJECT ACTIONS ---
    const handleCreateProject = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_BASE}/projects`, projectForm);
            setShowProjectModal(false);
            setProjectForm({ name: "", client: "", type: "Web" });
            fetchProjects();
        } catch (e) { alert("Failed to create project"); }
    };

    const handleDeleteProject = async (e, pid) => {
        e.stopPropagation(); 
        if(confirm("Delete Project?")) {
            try {
                await axios.delete(`${API_BASE}/projects/${pid}`);
                setProjects(projects.filter(p => p.id !== pid));
            } catch (err) {
                alert("Failed to delete.");
                fetchProjects(); 
            }
        }
    }

    // --- SCRIPT ACTIONS ---
    const openNewScriptModal = () => {
        setScriptForm({ configId: null, name: "", tool: selectedTool, path: scriptPath || "" });
        setShowScriptModal(true);
    };

    const saveScript = async () => {
        if(!scriptForm.name) return alert("Enter name");
        try {
            if(scriptForm.configId) {
                // Update Existing
                await axios.put(`${API_BASE}/projects/${selectedProject.id}/configs/${scriptForm.configId}`, scriptForm);
            } else {
                // Create New
                await axios.post(`${API_BASE}/projects/${selectedProject.id}/configs`, scriptForm);
            }
            
            setShowScriptModal(false);
            
            // Refresh data to show changes immediately
            const res = await axios.get(`${API_BASE}/projects`);
            setProjects(res.data);
            const freshProject = res.data.find(p => p.id === selectedProject.id);
            if (freshProject) setSelectedProject(freshProject);

        } catch (e) { 
            console.error(e);
            alert("Failed to save script"); 
        }
    };

    const deleteScript = async (cid) => {
        if(!confirm("Are you sure you want to delete this script?")) return;

        try {
            await axios.delete(`${API_BASE}/projects/${selectedProject.id}/configs/${cid}`);
            
            // Re-fetch fresh data from server
            const res = await axios.get(`${API_BASE}/projects`);
            setProjects(res.data);

            const freshProjectData = res.data.find(p => p.id === selectedProject.id);
            if (freshProjectData) setSelectedProject(freshProjectData);

        } catch (error) {
            console.error("Delete failed:", error);
            alert("Failed to delete script.");
        }
    };

    const loadConfig = (c) => { setSelectedTool(c.tool); setScriptPath(c.path); setActiveTab("runner"); };

    const filteredProjects = projects.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === "All" || p.type === filterType;
        return matchesSearch && matchesType;
    });

    const inputClass = "w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 transition-colors text-slate-700 dark:text-slate-200 font-medium";
    const labelClass = "block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1";

    if(loading) return <div className="h-screen flex items-center justify-center text-slate-500 text-sm">Loading Workspace...</div>;

    // VIEW 1: PROJECT DIRECTORY
    if (viewMode === 'list') {
        return (
            <div className="flex flex-col h-screen bg-slate-50 dark:bg-[#0f111a] font-sans animate-fade-in overflow-hidden">
                <div className="flex-1 overflow-y-auto p-4 md:p-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Project Explorer</h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Manage and launch your automation suites.</p>
                        </div>
                        <button onClick={() => setShowProjectModal(true)} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 whitespace-nowrap text-xs">
                            <Plus size={16}/> Create New Project
                        </button>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm mb-4 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-2 text-slate-400" size={14}/>
                            <input className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-1.5 pl-9 pr-4 text-xs focus:outline-none focus:border-indigo-500 transition" placeholder="Search projects by name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        </div>
                        <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
                            {['All', 'Web', 'API', 'Mobile'].map(type => (
                                <button key={type} onClick={() => setFilterType(type)} className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${filterType === type ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`}>{type}</button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[800px]">
                                <thead className="bg-slate-50 dark:bg-slate-950/50 text-slate-500 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                                    <tr><th className="p-3 w-1/3">Project Name</th><th className="p-3">Client / Environment</th><th className="p-3">Platform</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                                    {filteredProjects.map((p) => (
                                        <tr key={p.id} onClick={() => handleOpenProject(p)} className="group hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition cursor-pointer">
                                            <td className="p-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md group-hover:scale-110 transition-transform">{p.name.charAt(0)}</div>
                                                    <div><div className="font-bold text-slate-800 dark:text-white text-sm">{p.name}</div></div>
                                                </div>
                                            </td>
                                            <td className="p-3"><div className="font-medium text-slate-600 dark:text-slate-300">{p.client}</div></td>
                                            <td className="p-3"><span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold ${p.type === 'Web' ? 'bg-blue-100 text-blue-700' : p.type === 'API' ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'}`}>{p.type === 'Web' ? <Globe size={12}/> : p.type === 'API' ? <Server size={12}/> : <Smartphone size={12}/>}{p.type}</span></td>
                                            <td className="p-3"><span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-500/20"><div className="w-1 h-1 rounded-full bg-emerald-500"></div> Active</span></td>
                                            <td className="p-3 text-right">
                                                <div className="flex justify-end items-center gap-2">
                                                    <button className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-700 transition flex items-center gap-1 shadow-sm"><FolderOpen size={14}/> Open</button>
                                                    <button onClick={(e) => handleDeleteProject(e, p.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition"><Trash2 size={14}/></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filteredProjects.length === 0 && <div className="p-10 text-center text-slate-400">No projects found.</div>}
                        </div>
                    </div>

                    {showProjectModal && (
                        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
                            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl w-80 shadow-2xl border border-slate-200 dark:border-slate-800">
                                <div className="flex justify-between items-center mb-4"><h3 className="text-sm font-bold text-slate-800 dark:text-white">New Project</h3><button onClick={() => setShowProjectModal(false)} className="text-slate-400 hover:text-slate-600"><XCircle size={18}/></button></div>
                                <div className="space-y-3">
                                    <div><label className={labelClass}>Name</label><input className={inputClass} value={projectForm.name} onChange={e=>setProjectForm({...projectForm, name: e.target.value})} /></div>
                                    <div><label className={labelClass}>Client</label><input className={inputClass} value={projectForm.client} onChange={e=>setProjectForm({...projectForm, client: e.target.value})} /></div>
                                    <div><label className={labelClass}>Type</label><select className={inputClass} onChange={e => setProjectForm({...projectForm, type: e.target.value})}><option>Web</option><option>API</option><option>Mobile</option></select></div>
                                    <div className="flex gap-2 pt-2"><button onClick={() => setShowProjectModal(false)} className="flex-1 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-lg">Cancel</button><button onClick={handleCreateProject} className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold">Create</button></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // VIEW 2: EXECUTION WORKSPACE (IDE)
    return (
        <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 overflow-hidden font-sans animate-in slide-in-from-right-4 duration-300">
            <div className="flex-1 flex flex-col min-w-0 bg-[#f8fafc] dark:bg-[#0f111a] w-full h-full">
                <div className="h-12 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 bg-white dark:bg-slate-950 shadow-sm z-10 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <button onClick={handleBackToDirectory} className="p-1.5 -ml-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg transition mr-1 flex-shrink-0" title="Back"><ArrowLeft size={18}/></button>
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow-md flex-shrink-0">{selectedProject?.name.charAt(0)}</div>
                        <div className="truncate"><h1 className="text-sm font-bold text-slate-800 dark:text-white leading-none truncate">{selectedProject?.name}</h1><div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5"><span className="truncate">{selectedProject?.client}</span><span className="w-1 h-1 bg-slate-300 rounded-full flex-shrink-0"></span><span className="uppercase font-bold tracking-wider">{selectedProject?.type}</span></div></div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={openNewScriptModal} className="hidden md:flex px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-[10px] font-bold items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 transition"><Save size={12}/> Save Config</button>
                        <div className="hidden md:block h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1"></div>
                        <div className="flex bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
                            {['runner', 'scripts', 'history', 'scheduler'].map(tab => (
                                <button key={tab} onClick={() => setActiveTab(tab)} className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase transition-all flex items-center gap-1.5 ${activeTab === tab ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                                    {tab === 'runner' && <Play size={10} />}
                                    {tab === 'scripts' && <FileCode size={10} />}
                                    {tab === 'history' && <Clock size={10} />}
                                    {tab === 'scheduler' && <CalendarClock size={10} />}
                                    {tab}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="flex-1 p-3 md:p-4 overflow-hidden h-full">
                    {activeTab === 'runner' && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4 h-full min-h-0">
                            <div className="lg:col-span-4 flex flex-col h-full bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-0">
                                <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex-shrink-0"><h3 className="font-bold flex items-center gap-2 text-slate-700 dark:text-slate-200 text-xs"><Settings size={14} className="text-indigo-500"/> Execution Settings</h3></div>
                                <div className="p-3 flex-1 flex flex-col gap-3 overflow-y-auto">
                                    <div>
                                        <label className={labelClass}>Framework</label>
                                        <div className="relative">
                                            <select className={`${inputClass} appearance-none cursor-pointer`} value={selectedTool} onChange={e => setSelectedTool(e.target.value)}>
                                                <option value="Postman">Postman (Newman CLI)</option>
                                                <option value="Playwright">Playwright (Node.js)</option>
                                                <option value="Eclipse">Selenium (Java)</option>
                                                <option value="Katalon">Katalon Studio</option>
                                                <option value="NodeScript">Custom Node.js Script</option> 
                                            </select>
                                            <div className="absolute right-3 top-2 pointer-events-none text-slate-400"><Layers size={12}/></div>
                                        </div>
                                    </div>
                                    <div>
                                        <label className={labelClass}>Source Path</label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1 min-w-0">
                                                <FileCode className="absolute left-3 top-2 text-slate-400" size={14} />
                                                <input className={`${inputClass} pl-9`} placeholder="Select file..." value={scriptPath} onChange={e => setScriptPath(e.target.value)} />
                                            </div>
                                            {/* ✅ Browse Button with Upload */}
                                            <button 
                                                onClick={() => fileInputRef.current.click()}
                                                className="px-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition flex-shrink-0" 
                                                title="Upload Script"
                                            >
                                                <FolderOpen size={14}/>
                                            </button>
                                            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                                        </div>
                                    </div>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-800 space-y-2"><span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Options</span><label className="flex items-center gap-2 cursor-pointer group"><div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition ${isHeaded ? 'bg-indigo-600 border-indigo-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'}`}>{isHeaded && <CheckCircle size={10} className="text-white"/>}</div><input type="checkbox" checked={isHeaded} onChange={e => setIsHeaded(e.target.checked)} className="hidden"/><span className="text-xs font-medium text-slate-600 dark:text-slate-300 group-hover:text-indigo-600 transition">Headed Mode</span></label></div>
                                </div>
                                <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex-shrink-0">{!isRunning ? (<button onClick={runAutomation} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-lg text-xs font-bold flex justify-center items-center gap-2 shadow-sm transition active:scale-95 group"><Play size={14} fill="currentColor"/> INITIALIZE RUN</button>) : (<button onClick={stopAutomation} className="w-full bg-red-500 hover:bg-red-400 text-white py-2 rounded-lg text-xs font-bold flex justify-center items-center gap-2 shadow-sm transition animate-pulse"><Square size={14} fill="currentColor"/> ABORT PROCESS</button>)}</div>
                            </div>
                            <div className="lg:col-span-8 flex flex-col h-full bg-[#1e1e1e] rounded-xl border border-slate-300 dark:border-slate-800 shadow-xl overflow-hidden relative min-h-[300px]">
                                <div className="h-8 px-3 border-b border-white/10 bg-[#252526] flex justify-between items-center shrink-0"><div className="flex items-center gap-3"><span className="text-[10px] font-mono font-bold text-slate-400 flex items-center gap-2"><Terminal size={12}/> CONSOLE</span>{isRunning && <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/30 animate-pulse font-bold tracking-wider">● LIVE</span>}</div><div className="flex items-center gap-1"><button onClick={handleCopyLogs} className="p-1 text-slate-400 hover:text-white hover:bg-white/10 rounded transition" title="Copy"><Copy size={12}/></button><div className="w-px h-3 bg-white/10 mx-1"></div><button onClick={() => setLogs([])} className="p-1 text-slate-400 hover:text-white hover:bg-white/10 rounded transition" title="Clear"><RotateCcw size={12}/></button></div></div>
                                <div className="flex-1 p-3 overflow-auto font-mono text-[11px] leading-5 space-y-0.5 custom-scrollbar bg-[#1e1e1e]">{logs.length === 0 && <div className="flex flex-col items-center justify-center h-full text-slate-600 opacity-50"><Monitor size={32} className="mb-2"/><p>System Ready...</p></div>}{logs.map((log, i) => (<div key={i} className={`flex gap-2 hover:bg-white/5 px-1.5 py-0.5 -mx-1.5 rounded ${log.includes('[ERROR]') ? 'text-red-400' : log.includes('Pass') ? 'text-emerald-400' : 'text-slate-300'}`}><span className="text-slate-600 select-none w-14 text-right shrink-0">[{new Date().toLocaleTimeString('en-US',{hour12:false})}]</span><span className="whitespace-pre-wrap break-all">{log}</span></div>))}<div ref={logsEndRef}/></div>
                            </div>
                        </div>
                    )}
                    {activeTab === 'scripts' && (
                         <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden h-full flex flex-col">
                            <div className="flex-1 overflow-auto"><table className="w-full text-left border-collapse min-w-[600px]"><thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10"><tr><th className="p-3">Script Name</th><th className="p-3">Tool</th><th className="p-3">Path</th><th className="p-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">{selectedProject?.configs?.map(c => (<tr key={c.configId} className="group hover:bg-slate-50 dark:hover:bg-slate-900 transition"><td className="p-3"><div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2"><div className="p-1.5 bg-indigo-50 dark:bg-indigo-500/10 rounded text-indigo-500"><FileCode size={14}/></div>{c.name}</div></td><td className="p-3 text-slate-600 dark:text-slate-400"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-bold">{c.tool}</span></td><td className="p-3"><code className="bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded text-slate-500 dark:text-slate-400 font-mono">{c.path}</code></td><td className="p-3"><div className="flex justify-end gap-2"><button onClick={() => loadConfig(c)} className="p-1.5 text-indigo-600 bg-indigo-50 rounded"><Play size={12}/></button><button onClick={() => deleteScript(c.configId)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 size={12}/></button></div></td></tr>))}</tbody></table></div>
                        </div>
                    )}
                    {activeTab === 'history' && (
                         <div className="space-y-2 h-full overflow-y-auto">
                             {history.length > 0 ? history.map(h => (
                                 <div key={h.id} className="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between hover:border-indigo-300 transition shadow-sm text-xs">
                                     <div className="flex items-center gap-3">
                                         <div className={`p-1.5 rounded-full ${h.status === 'Pass' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>{h.status === 'Pass' ? <CheckCircle size={14}/> : <XCircle size={14}/>}</div>
                                         <div><div className="font-bold text-slate-800 dark:text-white">{h.tool} Execution</div><div className="text-[10px] text-slate-500">{new Date(h.date).toLocaleString()}</div></div>
                                     </div>
                                     <span className={`px-2 py-0.5 rounded-md font-bold border ${h.status === 'Pass' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-red-50 border-red-200 text-red-600'}`}>{h.status}</span>
                                 </div>
                             )) : <div className="text-center text-slate-400 py-10">No execution history yet.</div>}
                         </div>
                    )}
                    {activeTab === 'scheduler' && (
                        <div className="h-full flex flex-col bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 overflow-y-auto">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2"><CalendarClock size={16} className="text-indigo-500"/> Scheduled Jobs</h3>
                                <button className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold flex items-center gap-2 transition" onClick={() => window.location.href = '/scheduler'}><ExternalLink size={12}/> Open Full Scheduler</button>
                            </div>
                            <div className="space-y-2">
                                {projectSchedules.length > 0 ? projectSchedules.map(sch => (
                                    <div key={sch.id} className="p-3 rounded-lg border border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] flex justify-between items-center">
                                        <div>
                                            <div className="text-xs font-bold text-slate-700 dark:text-slate-200">{sch.title}</div>
                                            <div className="text-[10px] text-slate-500 mt-0.5 flex gap-2">
                                                <span>📅 {sch.date}</span> <span>⏰ {sch.time}</span> <span>🔁 {sch.frequency}</span>
                                            </div>
                                        </div>
                                        <div className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${sch.type === 'API' ? 'bg-emerald-100 text-emerald-600' : 'bg-purple-100 text-purple-600'}`}>{sch.type}</div>
                                    </div>
                                )) : <div className="text-center text-xs text-slate-400 py-10">No active schedules for this project.</div>}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            {/* Script Modal */}
            {showScriptModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl w-[400px] shadow-2xl border border-slate-200 dark:border-slate-800">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Save Configuration</h3>
                        <div className="space-y-3">
                            <div><label className={labelClass}>Name</label><input className={inputClass} value={scriptForm.name} onChange={e=>setScriptForm({...scriptForm, name: e.target.value})} /></div>
                            <div>
                                <label className={labelClass}>Tool</label>
                                <select className={inputClass} value={scriptForm.tool} onChange={e=>setScriptForm({...scriptForm, tool: e.target.value})}>
                                    <option value="Postman">Postman</option>
                                    <option value="Playwright">Playwright</option>
                                    <option value="Eclipse">Eclipse</option>
                                    <option value="Katalon">Katalon</option>
                                    <option value="NodeScript">Custom Node.js Script</option>
                                </select>
                            </div>
                            <div><label className={labelClass}>Path</label><input className={`${inputClass} font-mono`} value={scriptForm.path} onChange={e=>setScriptForm({...scriptForm, path: e.target.value})} /></div>
                            <div className="flex gap-2 pt-2"><button onClick={() => setShowScriptModal(false)} className="flex-1 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-lg">Cancel</button><button onClick={saveScript} className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold">Save</button></div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}