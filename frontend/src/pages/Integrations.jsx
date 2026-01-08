import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { 
  Github, Slack, Server, 
  CheckCircle, XCircle, Settings, ExternalLink, Save, 
  ToggleLeft, ToggleRight, Layout, RefreshCw, Activity, 
  AlertTriangle, FileDown, UploadCloud, FileSpreadsheet
} from 'lucide-react';

/* --- CONFIG --- */
const API_BASE = "http://localhost:5000/api";

const initialIntegrations = [
  // { 
  //   id: 1, 
  //   name: 'GitHub', 
  //   category: 'Version Control', 
  //   icon: Github, 
  //   status: 'connected', 
  //   description: 'Sync scripts, manage branches, and trigger runs from commits.',
  //   color: 'bg-gray-900 text-white',
  //   fields: [{ key: 'token', label: 'Personal Access Token', type: 'password' }, { key: 'repo', label: 'Repo URL', type: 'text' }]
  // },
  // { 
  //   id: 2, 
  //   name: 'Slack', 
  //   category: 'Notifications', 
  //   icon: Slack, 
  //   status: 'disconnected', 
  //   description: 'Send real-time test execution reports and alerts to channels.',
  //   color: 'bg-[#4A154B] text-white',
  //   fields: [{ key: 'webhook', label: 'Webhook URL', type: 'text' }, { key: 'channel', label: 'Default Channel', type: 'text' }]
  // },
  { 
    id: 3, 
    name: 'OpenProject', 
    category: 'Project Mgmt', 
    icon: Layout, 
    status: 'connected', 
    description: 'Track automation tasks, log bugs, and sync daily status reports.',
    color: 'bg-[#1A9C8B] text-white',
    fields: [
        { key: 'url', label: 'Instance URL (e.g., http://.../projects/my-project)', type: 'text' }, 
        { key: 'apiKey', label: 'API Key', type: 'password' }
    ],
    hasDailyStatus: true 
  }
  // { 
  //   id: 4, 
  //   name: 'Jenkins', 
  //   category: 'CI/CD', 
  //   icon: Server, 
  //   status: 'connected', 
  //   description: 'Trigger pipelines based on test results or scheduled jobs.',
  //   color: 'bg-[#D33833] text-white',
  //   fields: [{ key: 'url', label: 'Jenkins URL', type: 'text' }, { key: 'token', label: 'Job Token', type: 'password' }]
  // }
];

export default function Integrations() {
  const [integrations, setIntegrations] = useState(initialIntegrations);
  const [expandedId, setExpandedId] = useState(null);
  
  // State for Configuration & Data
  const [configValues, setConfigValues] = useState({});
  const [statusData, setStatusData] = useState({}); 
  const [loading, setLoading] = useState({}); 

  // File Upload Refs
  const fileInputRef = useRef(null);
  const [importingId, setImportingId] = useState(null);

  // --- 1. LOAD CONFIGS ---
  useEffect(() => {
    axios.get(`${API_BASE}/integrations`)
      .then(res => { if(res.data && !Array.isArray(res.data)) setConfigValues(res.data); })
      .catch(err => console.error("Failed to load configs", err));
  }, []);

  // --- 2. ACTION HANDLERS ---

  // Handle Input Changes
  const handleInputChange = (toolId, fieldKey, value) => {
    setConfigValues(prev => ({
        ...prev,
        [toolId]: { ...(prev[toolId] || {}), [fieldKey]: value }
    }));
  };

  // Save Settings to Backend
  const saveSettings = async (toolId) => {
    try {
        await axios.post(`${API_BASE}/integrations`, { id: toolId, config: configValues[toolId] });
        alert("Configuration Saved Successfully!");
        setExpandedId(null);
    } catch (error) { alert("Failed to save configuration"); }
  };

  // Toggle Connected Status (Visual Only for now)
  const toggleStatus = (id) => {
    setIntegrations(integrations.map(item => item.id === id ? { ...item, status: item.status === 'connected' ? 'disconnected' : 'connected' } : item));
  };

  // --- 3. OPENPROJECT SPECIFIC ACTIONS ---

  // Sync Live Status
  const fetchDailyStatus = async (toolId) => {
    const config = configValues[toolId];
    if (!config?.url || !config?.apiKey) return alert("Configure OpenProject first.");
    
    setLoading(prev => ({ ...prev, [toolId]: true }));
    try {
      const res = await axios.post(`${API_BASE}/integrations/openproject/status`, config);
      setStatusData(prev => ({ ...prev, [toolId]: { isError: false, counts: res.data.counts, total: res.data.total } }));
    } catch (error) {
        setStatusData(prev => ({ ...prev, [toolId]: { isError: true, details: "Sync Failed" } }));
    } finally {
        setLoading(prev => ({ ...prev, [toolId]: false }));
    }
  };

  // Export Data to Excel
  const handleExport = async (toolId) => {
    const config = configValues[toolId];
    if (!config) return;
    if (!confirm("Download full Excel report?")) return;

    try {
        const response = await axios.post(`${API_BASE}/integrations/openproject/export`, config, { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `OpenProject_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    } catch (error) { alert("Export failed."); }
  };

  // ✅ UPDATED: Download Excel Template from Backend
  const downloadSampleTemplate = async () => {
    try {
        const response = await axios.get(`${API_BASE}/integrations/openproject/sample`, { 
            responseType: 'blob' // Important for file downloads
        });
        
        // Create a download link for the blob
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', "OpenProject_Import_Template.xlsx"); // .xlsx extension
        document.body.appendChild(link);
        link.click();
        link.remove();
    } catch (error) {
        console.error(error);
        alert("Failed to download template. Ensure backend is running.");
    }
  };

  // Trigger File Import
  const triggerImport = (toolId) => {
    setImportingId(toolId);
    if (fileInputRef.current) fileInputRef.current.click();
  };

  // Handle File Upload
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !importingId) return;

    const config = configValues[importingId];
    if (!config) return alert("Configuration missing.");

    const formData = new FormData();
    formData.append('file', file);
    formData.append('url', config.url);
    formData.append('apiKey', config.apiKey);

    setLoading(prev => ({ ...prev, [importingId]: true }));
    try {
        const res = await axios.post(`${API_BASE}/integrations/openproject/import`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        alert(`✅ ${res.data.message}\n${res.data.details}`);
        fetchDailyStatus(importingId); // Refresh data
    } catch (error) {
        alert("❌ Import Failed. Check server logs.");
    } finally {
        setLoading(prev => ({ ...prev, [importingId]: false }));
        setImportingId(null);
        e.target.value = ""; 
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-fade-in pb-10">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Integrations</h1>
          <p className="text-slate-500 dark:text-slate-400">Connect tools to streamline your workflow.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
        {integrations.map((tool) => (
          <div key={tool.id} className={`group bg-white dark:bg-[#151521] rounded-2xl border transition-all duration-300 overflow-hidden ${tool.status === 'connected' ? 'border-emerald-500/50 shadow-md' : 'border-slate-200 dark:border-white/5'}`}>
             
             <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                   <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl shadow-lg ${tool.color}`}><tool.icon size={24} /></div>
                      <div>
                         <h3 className="text-lg font-bold text-slate-900 dark:text-white">{tool.name}</h3>
                         <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{tool.category}</span>
                      </div>
                   </div>
                   <button onClick={() => toggleStatus(tool.id)} className={`transition-colors duration-300 ${tool.status === 'connected' ? 'text-emerald-500' : 'text-slate-300'}`}>
                      {tool.status === 'connected' ? <ToggleRight size={40} fill="currentColor"/> : <ToggleLeft size={40} />}
                   </button>
                </div>
                
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 min-h-[40px]">{tool.description}</p>

                {/* --- OPENPROJECT DASHBOARD --- */}
                {tool.hasDailyStatus && tool.status === 'connected' && (
                  <div className={`mb-4 p-3 rounded-xl border ${statusData[tool.id]?.isError ? 'bg-red-50 border-red-100' : 'bg-slate-50 dark:bg-black/20 border-slate-100 dark:border-white/5'}`}>
                    
                    {/* TOOLBAR */}
                    <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                           <Activity size={14} className="text-indigo-500"/><span>Live Dashboard</span>
                        </div>
                        <div className="flex gap-2">
                            {/* DOWNLOAD SAMPLE */}
                            <button onClick={downloadSampleTemplate} title="Download Template" className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 transition">
                                <FileSpreadsheet size={14}/>
                            </button>
                            {/* EXPORT */}
                            <button onClick={() => handleExport(tool.id)} title="Export Report" className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 transition">
                                <FileDown size={14}/>
                            </button>
                            {/* IMPORT */}
                            <button onClick={() => triggerImport(tool.id)} title="Import Tickets" className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-200 transition">
                                <UploadCloud size={14}/>
                            </button>
                            {/* SYNC */}
                            <button onClick={() => fetchDailyStatus(tool.id)} disabled={loading[tool.id]} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-500 transition">
                                <RefreshCw size={10} className={loading[tool.id] ? "animate-spin" : ""} /> {loading[tool.id] ? "Syncing" : "Sync"}
                            </button>
                        </div>
                    </div>

                    {/* METRICS GRID */}
                    {statusData[tool.id]?.counts ? (
                        <div className="grid grid-cols-3 gap-2">
                            <div className="bg-slate-800 text-white border border-slate-700 rounded-lg p-2 text-center shadow-sm">
                                <div className="text-xl font-bold leading-none">{statusData[tool.id].total}</div>
                                <div className="text-[9px] font-bold text-slate-300 uppercase mt-1">Total</div>
                            </div>
                            <div className="bg-white border border-slate-200 rounded-lg p-2 text-center">
                                <div className="text-lg font-bold text-slate-700 leading-none">{statusData[tool.id].counts.new}</div>
                                <div className="text-[9px] font-bold text-slate-500 uppercase mt-1">New</div>
                            </div>
                            <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 text-center">
                                <div className="text-lg font-bold text-orange-600 leading-none">{statusData[tool.id].counts.reopen}</div>
                                <div className="text-[9px] font-bold text-orange-500/80 uppercase mt-1">Reopen</div>
                            </div>
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 text-center">
                                <div className="text-lg font-bold text-blue-600 leading-none">{statusData[tool.id].counts.inProgress}</div>
                                <div className="text-[9px] font-bold text-blue-500/80 uppercase mt-1">In Progress</div>
                            </div>
                            <div className="bg-purple-50 border border-purple-200 rounded-lg p-2 text-center">
                                <div className="text-lg font-bold text-purple-600 leading-none">{statusData[tool.id].counts.toTest}</div>
                                <div className="text-[9px] font-bold text-purple-500/80 uppercase mt-1">To Be Test</div>
                            </div>
                            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 text-center">
                                <div className="text-lg font-bold text-emerald-600 leading-none">{statusData[tool.id].counts.readyForUAT}</div>
                                <div className="text-[9px] font-bold text-emerald-500/80 uppercase mt-1">Ready For UAT</div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-xs text-slate-400 py-4 border-2 border-dashed border-slate-200 rounded-xl">
                           {statusData[tool.id]?.isError ? "Connection Failed" : "Click 'Sync' to load data"}
                        </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between">
                   <div className={`flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full ${tool.status === 'connected' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {tool.status === 'connected' ? <CheckCircle size={12}/> : <XCircle size={12}/>}
                      {tool.status === 'connected' ? 'Connected' : 'Disconnected'}
                   </div>
                   <button onClick={() => setExpandedId(expandedId === tool.id ? null : tool.id)} className="flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-500 transition">
                      <Settings size={16} /> {expandedId === tool.id ? 'Close' : 'Configure'}
                   </button>
                </div>
             </div>

             {/* CONFIG PANEL */}
             <div className={`bg-slate-50 dark:bg-black/20 border-t border-slate-100 transition-all duration-300 ease-in-out overflow-hidden ${expandedId === tool.id ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="p-6 space-y-4">
                   {tool.fields.map((field, idx) => (
                      <div key={idx}>
                         <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">{field.label}</label>
                         <input type={field.type} value={(configValues[tool.id] && configValues[tool.id][field.key]) || ''} onChange={(e) => handleInputChange(tool.id, field.key, e.target.value)} placeholder={`Enter ${field.label}...`} className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm outline-none focus:border-indigo-500" />
                      </div>
                   ))}
                   <div className="flex justify-end pt-2">
                      <button onClick={() => saveSettings(tool.id)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-indigo-500"><Save size={16} /> Save</button>
                   </div>
                </div>
             </div>

          </div>
        ))}
      </div>
      
      {/* Hidden File Input */}
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".xlsx, .xls" className="hidden" />
    </div>
  );
}