// import { useEffect, useState, useRef } from "react";
// import { useParams } from "react-router-dom";
// import axios from "axios";
// import { Play, Square, Save, Trash2, Terminal, FileCode, RotateCcw } from "lucide-react";

// export default function ProjectDetails() {
//   const { id } = useParams();
//   const [project, setProject] = useState(null);
  
//   // Automation State
//   const [logs, setLogs] = useState([]);
//   const [isRunning, setIsRunning] = useState(false);
//   const [scriptPath, setScriptPath] = useState("");
//   const [selectedTool, setSelectedTool] = useState("Eclipse");
//   const [isHeaded, setIsHeaded] = useState(false);
  
//   // Config State
//   const [configName, setConfigName] = useState("");
//   const [showConfigForm, setShowConfigForm] = useState(false);

//   const logsEndRef = useRef(null);

//   const fetchProject = () => axios.get(`http://localhost:5000/api/projects/${id}`).then(res => setProject(res.data));

//   // Polling for Logs
//   useEffect(() => {
//     let interval;
//     if (isRunning) {
//         interval = setInterval(async () => {
//             try {
//                 const res = await axios.get(`http://localhost:5000/api/test-status/${id}`);
//                 setLogs(res.data.logs || []);
//                 if (res.data.status === 'stopped') setIsRunning(false);
//             } catch (e) { console.error("Polling error", e); }
//         }, 1000); // Fetch every 1 second
//     }
//     return () => clearInterval(interval);
//   }, [isRunning, id]);

//   // Auto-scroll to bottom of logs
//   useEffect(() => {
//     logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [logs]);

//   useEffect(() => { fetchProject(); }, []);

//   // --- ACTIONS ---

//   const runAutomation = async () => {
//     if(!scriptPath) return alert("Enter path");
//     setLogs(["Initializing..."]);
//     await axios.post(`http://localhost:5000/api/clear-logs/${id}`);
    
//     try {
//         await axios.post("http://localhost:5000/api/run-test", {
//             projectId: id,
//             tool: selectedTool,
//             scriptPath: scriptPath,
//             isHeaded: isHeaded // <--- SEND CHECKBOX STATUS
//         });
//         setIsRunning(true);
//     } catch (err) {
//         alert(err.response?.data?.message || "Failed to start");
//     }
//   };

//   const stopAutomation = async () => {
//     try {
//         await axios.post(`http://localhost:5000/api/stop-test/${id}`);
//         // Polling will detect 'stopped' status in next tick
//     } catch (err) { alert("Failed to stop"); }
//   };

//   const saveConfig = async () => {
//     if(!configName) return alert("Enter config name (e.g., Smoke Test)");
//     await axios.post(`http://localhost:5000/api/projects/${id}/configs`, {
//         name: configName,
//         tool: selectedTool,
//         path: scriptPath
//     });
//     setConfigName("");
//     setShowConfigForm(false);
//     fetchProject(); // Refresh list
//   };

//   const loadConfig = (config) => {
//       setSelectedTool(config.tool);
//       setScriptPath(config.path);
//   };

//   const deleteConfig = async (configId) => {
//       if(!confirm("Delete this config?")) return;
//       await axios.delete(`http://localhost:5000/api/projects/${id}/configs/${configId}`);
//       fetchProject();
//   };

//   if (!project) return <div>Loading...</div>;

//   return (
//     <div className="p-6 max-w-6xl mx-auto">
//         <h1 className="text-3xl font-bold mb-2 text-slate-800">{project.name}</h1>
//         <p className="text-slate-500 mb-6">Automation & Configuration Hub</p>
        
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
//             {/* LEFT COLUMN: RUNNER */}
//             <div className="lg:col-span-2 space-y-6">
                
//                 {/* 1. RUNNER CARD */}
//                 <div className="glass-card p-6 border-l-4 border-indigo-600">
//                     <div className="flex justify-between items-center mb-4">
//                         <h2 className="text-xl font-bold flex items-center gap-2">
//                             <Terminal size={20}/> Test Runner
//                         </h2>
//                         {/* Save Config Button */}
//                         <button onClick={() => setShowConfigForm(!showConfigForm)} className="text-xs flex items-center gap-1 text-indigo-600 font-bold hover:underline">
//                             <Save size={14}/> Save as Config
//                         </button>
//                     </div>
//                     {/* SHOW BROWSER TOGGLE */}
//                         {selectedTool === 'Playwright' && (
//                             <div className="flex items-center gap-2 mb-4 p-2 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg border border-indigo-100 dark:border-indigo-500/20">
//                                 <input 
//                                     type="checkbox" 
//                                     id="headedMode"
//                                     checked={isHeaded}
//                                     onChange={e => setIsHeaded(e.target.checked)}
//                                     className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
//                                 />
//                                 <label htmlFor="headedMode" className="text-sm font-bold text-indigo-700 dark:text-indigo-300 cursor-pointer select-none">
//                                     Show Browser (Headed Mode)
//                                 </label>
//                             </div>
//                         )}

//                     {/* New Config Form */}
//                     {showConfigForm && (
//                         <div className="bg-indigo-50 p-3 rounded mb-4 flex gap-2 animate-pulse">
//                             <input className="flex-1 p-2 border rounded text-sm" placeholder="Config Name (e.g. Daily Smoke)" value={configName} onChange={e=>setConfigName(e.target.value)}/>
//                             <button onClick={saveConfig} className="bg-indigo-600 text-white px-3 rounded text-sm">Save</button>
//                         </div>
//                     )}

//                     <div className="space-y-4">
//                         <div className="grid grid-cols-3 gap-4">
//                             <div>
//                                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tool</label>
//                                 <select className="w-full p-2 border rounded bg-white" value={selectedTool} onChange={e => setSelectedTool(e.target.value)}>
//                                     <option value="Eclipse">Eclipse (Runnable JAR)</option>
//                                     <option value="Postman">Postman (Newman)</option>
//                                     <option value="Katalon">Katalon Studio</option>
//                                     <option value="Playwright">Playwright (Node.js)</option> {/* <--- NEW OPTION */}
//                                 </select>
//                             </div>
//                             <div className="col-span-2">
//                                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Script Path / Command</label>
//                                 <input 
//                                     className="w-full p-2 border rounded font-mono text-sm" 
//                                     placeholder="C:\Tests\Run.jar"
//                                     value={scriptPath}
//                                     onChange={e => setScriptPath(e.target.value)}
//                                 />
//                             </div>
//                         </div>

//                         <div className="flex gap-3">
//                             {!isRunning ? (
//                                 <button onClick={runAutomation} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded font-bold flex justify-center items-center gap-2">
//                                     <Play size={18}/> Run Test
//                                 </button>
//                             ) : (
//                                 <button onClick={stopAutomation} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded font-bold flex justify-center items-center gap-2 animate-pulse">
//                                     <Square size={18}/> Stop Execution
//                                 </button>
//                             )}
//                             <button onClick={() => {setLogs([]); axios.post(`http://localhost:5000/api/clear-logs/${id}`)}} className="px-4 border rounded hover:bg-slate-100 text-slate-600">
//                                 <RotateCcw size={18}/>
//                             </button>
//                         </div>
//                     </div>
//                 </div>

//                 {/* 2. REAL-TIME CONSOLE */}
//                 <div className="bg-slate-900 rounded-xl p-4 shadow-inner min-h-[300px] max-h-[500px] overflow-auto flex flex-col text-xs leading-relaxed">
//                     <div className="flex justify-between text-slate-500 border-b border-slate-700 pb-2 mb-2 sticky top-0 bg-slate-900 z-10">
//                         <span className="font-bold">Console Output</span>
//                         {isRunning && <span className="text-green-400 animate-pulse">● Live Execution</span>}
//                     </div>
                    
//                     <div className="flex-1 space-y-0.5">
//                         {logs.length === 0 && <span className="text-slate-600 italic">Ready to execute...</span>}
                        
//                         {logs.map((log, i) => (
//                             // FIX: 'whitespace-pre-wrap' preserves the spaces in the Newman table
//                             // FIX: 'font-mono' ensures all characters are the same width so lines align
//                             <div key={i} className={`whitespace-pre-wrap font-mono ${
//                                 log.includes('[ERROR]') || log.includes('Exception') || log.includes('error:') 
//                                 ? 'text-red-400' 
//                                 : log.includes('success') || log.includes('Pass')
//                                 ? 'text-green-400'
//                                 : 'text-slate-300'
//                             }`}>
//                                 {log}
//                             </div>
//                         ))}
//                         <div ref={logsEndRef} />
//                     </div>
//                 </div>
//             </div>

//             {/* RIGHT COLUMN: CONFIGS & MANUAL LOGS */}
//             <div className="space-y-6">
                
//                 {/* 3. SAVED CONFIGURATIONS (The New CRUD) */}
//                 <div className="glass-card p-5">
//                     <h3 className="font-bold mb-3 flex items-center gap-2 text-slate-700">
//                         <FileCode size={18}/> Saved Configs
//                     </h3>
//                     <div className="space-y-2 max-h-60 overflow-y-auto">
//                         {project.configs?.length === 0 && <p className="text-xs text-slate-400">No saved configs yet.</p>}
//                         {project.configs?.map(conf => (
//                             <div key={conf.configId} className="p-3 border rounded bg-slate-50 hover:bg-white transition group">
//                                 <div className="flex justify-between items-start mb-1">
//                                     <span className="font-bold text-sm text-indigo-700">{conf.name}</span>
//                                     <button onClick={() => deleteConfig(conf.configId)} className="text-slate-300 hover:text-red-500"><Trash2 size={14}/></button>
//                                 </div>
//                                 <div className="text-xs text-slate-500 mb-2 truncate" title={conf.path}>{conf.tool}</div>
//                                 <button onClick={() => loadConfig(conf)} className="w-full py-1 bg-white border border-indigo-200 text-indigo-600 text-xs rounded hover:bg-indigo-50 font-medium">
//                                     Load
//                                 </button>
//                             </div>
//                         ))}
//                     </div>
//                 </div>

//                 {/* 4. MANUAL LOGS (Existing Feature) */}
//                 <div className="glass-card p-5">
//                      {/* ... (Existing Manual Log Form - You can keep your previous code here if you want) ... */}
//                      <p className="text-slate-400 text-center italic text-sm">Manual logging area (Keep previous code here)</p>
//                 </div>
//             </div>
//         </div>
//     </div>
//   );
// }

// import { useEffect, useState, useRef } from "react";
// import { useParams, useLocation } from "react-router-dom"; // <--- Added useLocation
// import axios from "axios";
// import { Play, Square, Save, Trash2, Terminal, FileCode, RotateCcw } from "lucide-react";

// export default function ProjectDetails() {
//   const { id } = useParams();
//   const location = useLocation(); // <--- To catch the data passed from DataCenter
//   const [project, setProject] = useState(null);
  
//   // Automation State
//   const [logs, setLogs] = useState([]);
//   const [isRunning, setIsRunning] = useState(false);
//   const [scriptPath, setScriptPath] = useState("");
//   const [selectedTool, setSelectedTool] = useState("Eclipse");
//   const [isHeaded, setIsHeaded] = useState(false);
  
//   // Config State
//   const [configName, setConfigName] = useState("");
//   const [showConfigForm, setShowConfigForm] = useState(false);

//   const logsEndRef = useRef(null);

//   const fetchProject = () => axios.get(`http://localhost:5000/api/projects/${id}`).then(res => setProject(res.data));

//   // 1. POLLING LOGS
//   useEffect(() => {
//     let interval;
//     if (isRunning) {
//         interval = setInterval(async () => {
//             try {
//                 const res = await axios.get(`http://localhost:5000/api/test-status/${id}`);
//                 setLogs(res.data.logs || []);
//                 if (res.data.status === 'stopped') setIsRunning(false);
//             } catch (e) { console.error("Polling error", e); }
//         }, 1000);
//     }
//     return () => clearInterval(interval);
//   }, [isRunning, id]);

//   useEffect(() => { logsEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [logs]);
//   useEffect(() => { fetchProject(); }, []);

//   // 2. AUTO-RUN LISTENER (The Magic Part) 🌟
//   useEffect(() => {
//       // Check if we arrived here from DataCenter with autoRun data
//       if (location.state && location.state.autoRunConfig) {
//           const config = location.state.autoRunConfig;
          
//           // Pre-fill inputs
//           setSelectedTool(config.tool);
//           setScriptPath(config.path);
          
//           // Trigger Run immediately
//           // (We pass values directly because state updates are async)
//           runAutomation(config.tool, config.path);
          
//           // Clean up state so it doesn't run again on F5 refresh
//           window.history.replaceState({}, document.title);
//       }
//   }, [location]);


//   // --- ACTIONS ---

//   // Updated to accept optional args for Auto-Run
//   const runAutomation = async (forceTool, forcePath) => {
//     const toolToRun = forceTool || selectedTool;
//     const pathToRun = forcePath || scriptPath;

//     if(!pathToRun) return alert("Enter path");
    
//     setLogs(["Initializing Execution Sequence...", `Tool: ${toolToRun}`, `Target: ${pathToRun}`]);
//     await axios.post(`http://localhost:5000/api/clear-logs/${id}`);
    
//     try {
//         await axios.post("http://localhost:5000/api/run-test", {
//             projectId: id,
//             tool: toolToRun,
//             scriptPath: pathToRun,
//             isHeaded: isHeaded
//         });
//         setIsRunning(true);
//     } catch (err) {
//         alert(err.response?.data?.message || "Failed to start");
//         setLogs(prev => [...prev, "[ERROR] Start Failed."]);
//     }
//   };

//   const stopAutomation = async () => {
//     try { await axios.post(`http://localhost:5000/api/stop-test/${id}`); } catch (err) { alert("Failed to stop"); }
//   };

//   const saveConfig = async () => {
//     if(!configName) return alert("Enter config name");
//     await axios.post(`http://localhost:5000/api/projects/${id}/configs`, { name: configName, tool: selectedTool, path: scriptPath });
//     setConfigName(""); setShowConfigForm(false); fetchProject();
//   };

//   const loadConfig = (config) => { setSelectedTool(config.tool); setScriptPath(config.path); };
//   const deleteConfig = async (cid) => { if(confirm("Delete?")) { await axios.delete(`http://localhost:5000/api/projects/${id}/configs/${cid}`); fetchProject(); } };

//   if (!project) return <div>Loading...</div>;

//   return (
//     <div className="p-8 max-w-7xl mx-auto text-slate-800 dark:text-slate-200">
//         <h1 className="text-3xl font-bold mb-2 heading-gradient">{project.name}</h1>
//         <p className="text-slate-500 dark:text-slate-400 mb-6">Automation & Configuration Hub</p>
        
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
//             {/* LEFT: RUNNER */}
//             <div className="lg:col-span-2 space-y-6">
//                 <div className="glass-card p-6 border-l-4 border-indigo-600">
//                     <div className="flex justify-between items-center mb-4">
//                         <h2 className="text-xl font-bold flex items-center gap-2"><Terminal size={20}/> Test Runner</h2>
//                         <button onClick={() => setShowConfigForm(!showConfigForm)} className="text-xs flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-bold hover:underline"><Save size={14}/> Save as Config</button>
//                     </div>

//                     {showConfigForm && (
//                         <div className="bg-indigo-50 dark:bg-indigo-500/20 p-3 rounded mb-4 flex gap-2">
//                             <input className="input-field py-1 text-sm" placeholder="Config Name" value={configName} onChange={e=>setConfigName(e.target.value)}/>
//                             <button onClick={saveConfig} className="bg-indigo-600 text-white px-3 rounded text-sm">Save</button>
//                         </div>
//                     )}

//                     <div className="space-y-4">
//                         <div className="grid grid-cols-3 gap-4">
//                             <div>
//                                 <label className="text-xs font-bold text-slate-500 uppercase ml-1">Tool</label>
//                                 <select className="input-field" value={selectedTool} onChange={e => setSelectedTool(e.target.value)}>
//                                     <option value="Eclipse">Eclipse</option>
//                                     <option value="Postman">Postman</option>
//                                     <option value="Katalon">Katalon</option>
//                                     <option value="Playwright">Playwright</option>
//                                 </select>
//                             </div>
//                             <div className="col-span-2">
//                                 <label className="text-xs font-bold text-slate-500 uppercase ml-1">Path</label>
//                                 <input className="input-field font-mono text-sm" placeholder="Script Path" value={scriptPath} onChange={e => setScriptPath(e.target.value)}/>
//                             </div>
//                         </div>

//                         {selectedTool === 'Playwright' && (
//                             <div className="flex items-center gap-2 mb-4">
//                                 <input type="checkbox" checked={isHeaded} onChange={e => setIsHeaded(e.target.checked)} className="w-4 h-4"/>
//                                 <label className="text-sm font-bold text-indigo-600 dark:text-indigo-400">Show Browser (Headed)</label>
//                             </div>
//                         )}

//                         <div className="flex gap-3">
//                             {!isRunning ? (
//                                 <button onClick={() => runAutomation()} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 shadow-lg hover:-translate-y-1 transition">
//                                     <Play size={18}/> Run Test
//                                 </button>
//                             ) : (
//                                 <button onClick={stopAutomation} className="flex-1 bg-red-600 hover:bg-red-500 text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 animate-pulse shadow-lg">
//                                     <Square size={18}/> Stop Execution
//                                 </button>
//                             )}
//                             <button onClick={() => {setLogs([]); axios.post(`http://localhost:5000/api/clear-logs/${id}`)}} className="px-4 border border-slate-300 dark:border-slate-600 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"><RotateCcw size={18}/></button>
//                         </div>
//                     </div>
//                 </div>

//                 {/* CONSOLE */}
//                 <div className="bg-slate-900 rounded-xl p-4 shadow-inner min-h-[300px] max-h-[500px] overflow-auto flex flex-col text-xs leading-relaxed">
//                     <div className="flex justify-between text-slate-500 border-b border-slate-700 pb-2 mb-2 sticky top-0 bg-slate-900 z-10">
//                         <span className="font-bold">Console Output</span>
//                         {isRunning && <span className="text-green-400 animate-pulse">● Live Execution</span>}
//                     </div>
//                     <div className="flex-1 space-y-0.5">
//                         {logs.length === 0 && <span className="text-slate-600 italic">Ready to execute...</span>}
//                         {logs.map((log, i) => (
//                             <div key={i} className={`whitespace-pre-wrap font-mono ${log.includes('[ERROR]') ? 'text-red-400' : log.includes('success') ? 'text-green-400' : 'text-slate-300'}`}>
//                                 {log}
//                             </div>
//                         ))}
//                         <div ref={logsEndRef} />
//                     </div>
//                 </div>
//             </div>

//             {/* RIGHT: CONFIGS */}
//             <div className="space-y-6">
//                 <div className="glass-card p-5">
//                     <h3 className="font-bold mb-3 flex items-center gap-2 heading-gradient"><FileCode size={18}/> Saved Configs</h3>
//                     <div className="space-y-2 max-h-60 overflow-y-auto">
//                         {project.configs?.map(conf => (
//                             <div key={conf.configId} className="p-3 border border-slate-200 dark:border-white/10 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 transition group">
//                                 <div className="flex justify-between items-start mb-1">
//                                     <span className="font-bold text-sm text-indigo-600 dark:text-indigo-400">{conf.name}</span>
//                                     <button onClick={() => deleteConfig(conf.configId)} className="text-slate-300 hover:text-red-500"><Trash2 size={14}/></button>
//                                 </div>
//                                 <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 truncate">{conf.tool}</div>
//                                 <button onClick={() => loadConfig(conf)} className="w-full py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 text-xs rounded hover:bg-indigo-50 dark:hover:bg-indigo-900/30 font-medium transition">Load</button>
//                             </div>
//                         ))}
//                         {project.configs?.length === 0 && <p className="text-xs text-slate-400">No saved configs yet.</p>}
//                     </div>
//                 </div>
//             </div>
//         </div>
//     </div>
//   );
// }


import { useEffect, useState, useRef } from "react";
import { useParams, useLocation } from "react-router-dom";
import axios from "axios";
import { Play, Square, Save, Trash2, Terminal, FileCode, RotateCcw, Clock, CheckCircle, XCircle } from "lucide-react";

export default function ProjectDetails() {
  const { id } = useParams();
  const location = useLocation();
  const [project, setProject] = useState(null);
  
  // States
  const [logs, setLogs] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [scriptPath, setScriptPath] = useState("");
  const [selectedTool, setSelectedTool] = useState("Eclipse");
  const [isHeaded, setIsHeaded] = useState(false);
  
  // History State
  const [history, setHistory] = useState([]);
  const [viewingHistory, setViewingHistory] = useState(false);

  // Config State
  const [configName, setConfigName] = useState("");
  const [showConfigForm, setShowConfigForm] = useState(false);

  const logsEndRef = useRef(null);

  const fetchProject = () => axios.get(`http://localhost:5000/api/projects/${id}`).then(res => setProject(res.data));
  
  // Fetch History List
  const fetchHistory = () => {
      axios.get(`http://localhost:5000/api/projects/${id}/history`).then(res => setHistory(res.data));
  };

  // Poll Logs
  useEffect(() => {
    let interval;
    if (isRunning) {
        interval = setInterval(async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/test-status/${id}`);
                setLogs(res.data.logs || []);
                if (res.data.status === 'stopped') {
                    setIsRunning(false);
                    fetchHistory(); // Refresh history list when run finishes
                }
            } catch (e) {}
        }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, id]);

  useEffect(() => { logsEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [logs]);
  useEffect(() => { fetchProject(); fetchHistory(); }, []);

  // Auto Run from Data Center
  useEffect(() => {
      if (location.state && location.state.autoRunConfig) {
          const config = location.state.autoRunConfig;
          setSelectedTool(config.tool);
          setScriptPath(config.path);
          runAutomation(config.tool, config.path);
          window.history.replaceState({}, document.title);
      }
  }, [location]);

  // Actions
  const runAutomation = async (forceTool, forcePath) => {
    const t = forceTool || selectedTool; const p = forcePath || scriptPath;
    if(!p) return alert("Enter path");
    setLogs(["Initializing...", `Tool: ${t}`, `Path: ${p}`]);
    setViewingHistory(false);
    await axios.post(`http://localhost:5000/api/clear-logs/${id}`);
    try {
        await axios.post("http://localhost:5000/api/run-test", { projectId: id, tool: t, scriptPath: p, isHeaded });
        setIsRunning(true);
    } catch (err) { alert("Start failed"); }
  };

  const stopAutomation = async () => { try { await axios.post(`http://localhost:5000/api/stop-test/${id}`); } catch(e){} };
  
  const saveConfig = async () => {
    if(!configName) return;
    await axios.post(`http://localhost:5000/api/projects/${id}/configs`, { name: configName, tool: selectedTool, path: scriptPath });
    setConfigName(""); setShowConfigForm(false); fetchProject();
  };

  const loadHistory = async (hid) => {
      const res = await axios.get(`http://localhost:5000/api/history/${id}/${hid}`);
      setLogs(res.data.logs);
      setViewingHistory(true);
  };

  const loadConfig = (c) => { setSelectedTool(c.tool); setScriptPath(c.path); };
  const deleteConfig = async (cid) => { if(confirm("Delete?")) { await axios.delete(`http://localhost:5000/api/projects/${id}/configs/${cid}`); fetchProject(); } };

  if (!project) return <div>Loading...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto text-slate-800 dark:text-slate-200">
        <h1 className="text-3xl font-bold mb-2 heading-gradient">{project.name}</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-6">Automation Hub</p>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* LEFT: RUNNER & CONSOLE */}
            <div className="lg:col-span-2 space-y-6">
                <div className="glass-card p-6 border-l-4 border-indigo-600">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold flex items-center gap-2"><Terminal size={20}/> Test Runner</h2>
                        <button onClick={() => setShowConfigForm(!showConfigForm)} className="text-xs text-indigo-500 font-bold hover:underline"><Save size={14}/> Save Config</button>
                    </div>
                    {showConfigForm && (
                        <div className="bg-indigo-50 dark:bg-indigo-500/20 p-3 rounded mb-4 flex gap-2">
                            <input className="input-field py-1 text-sm" placeholder="Config Name" value={configName} onChange={e=>setConfigName(e.target.value)}/>
                            <button onClick={saveConfig} className="bg-indigo-600 text-white px-3 rounded text-sm">Save</button>
                        </div>
                    )}
                    <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-4">
                            <select className="input-field" value={selectedTool} onChange={e => setSelectedTool(e.target.value)}>
                                <option>Eclipse</option><option>Postman</option><option>Katalon</option><option>Playwright</option>
                            </select>
                            <input className="input-field col-span-2 font-mono text-sm" placeholder="Script Path" value={scriptPath} onChange={e => setScriptPath(e.target.value)}/>
                        </div>
                        {selectedTool === 'Playwright' && (
                            <div className="flex items-center gap-2 mb-4">
                                <input type="checkbox" checked={isHeaded} onChange={e => setIsHeaded(e.target.checked)} className="w-4 h-4"/>
                                <label className="text-sm font-bold text-indigo-600 dark:text-indigo-400">Show Browser (Headed)</label>
                            </div>
                        )}
                        <div className="flex gap-3">
                            {!isRunning ? (
                                <button onClick={() => runAutomation()} className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 shadow-lg"><Play size={18}/> Run Test</button>
                            ) : (
                                <button onClick={stopAutomation} className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 animate-pulse"><Square size={18}/> Stop</button>
                            )}
                            <button onClick={() => {setLogs([]); setViewingHistory(false);}} className="px-4 border border-slate-300 dark:border-slate-600 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"><RotateCcw size={18}/></button>
                        </div>
                    </div>
                </div>

                {/* CONSOLE */}
                <div className="bg-slate-900 rounded-xl p-4 shadow-inner min-h-[300px] max-h-[500px] overflow-auto flex flex-col text-xs leading-relaxed">
                    <div className="flex justify-between text-slate-500 border-b border-slate-700 pb-2 mb-2 sticky top-0 bg-slate-900 z-10">
                        <span className="font-bold flex items-center gap-2">
                            Console Output
                            {viewingHistory && <span className="bg-yellow-600 text-white text-[10px] px-2 rounded">ARCHIVED LOG</span>}
                        </span>
                        {isRunning && <span className="text-green-400 animate-pulse">● Live Execution</span>}
                    </div>
                    <div className="flex-1 space-y-0.5">
                        {logs.map((log, i) => (
                            <div key={i} className={`whitespace-pre-wrap font-mono ${log.includes('[ERROR]') ? 'text-red-400' : log.includes('success') ? 'text-green-400' : 'text-slate-300'}`}>{log}</div>
                        ))}
                        <div ref={logsEndRef} />
                    </div>
                </div>
            </div>

            {/* RIGHT: HISTORY & CONFIGS */}
            <div className="space-y-6">
                
                {/* 📜 HISTORY SECTION */}
                <div className="glass-card p-5 max-h-[300px] overflow-y-auto">
                    <h3 className="font-bold mb-3 flex items-center gap-2 heading-gradient"><Clock size={18}/> Execution History</h3>
                    <div className="space-y-2">
                        {history.length === 0 && <p className="text-xs text-slate-400">No past runs.</p>}
                        {history.map(h => (
                            <div key={h.id} onClick={() => loadHistory(h.id)} className="p-3 border border-slate-200 dark:border-white/10 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-indigo-50 dark:hover:bg-white/10 cursor-pointer transition flex justify-between items-center group">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs font-bold ${h.status === 'Pass' ? 'text-green-500' : 'text-red-500'}`}>{h.status}</span>
                                        <span className="text-[10px] text-slate-400">{new Date(h.date).toLocaleString()}</span>
                                    </div>
                                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1">{h.tool}</div>
                                </div>
                                {h.status === 'Pass' ? <CheckCircle size={16} className="text-green-500"/> : <XCircle size={16} className="text-red-500"/>}
                            </div>
                        ))}
                    </div>
                </div>

                {/* CONFIGS SECTION */}
                <div className="glass-card p-5 max-h-[300px] overflow-y-auto">
                    <h3 className="font-bold mb-3 flex items-center gap-2 heading-gradient"><FileCode size={18}/> Saved Configs</h3>
                    <div className="space-y-2">
                        {project.configs?.map(conf => (
                            <div key={conf.configId} className="p-3 border border-slate-200 dark:border-white/10 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 transition group">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="font-bold text-sm text-indigo-600 dark:text-indigo-400">{conf.name}</span>
                                    <button onClick={() => deleteConfig(conf.configId)} className="text-slate-300 hover:text-red-500"><Trash2 size={14}/></button>
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 truncate">{conf.tool}</div>
                                <button onClick={() => loadConfig(conf)} className="w-full py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 text-xs rounded hover:bg-indigo-50 font-medium">Load</button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
}