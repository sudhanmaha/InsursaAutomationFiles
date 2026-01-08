import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { 
  Database, FileJson, FileSpreadsheet, Upload, Search, 
  Save, Download, Trash2, FileText, Loader2, AlertCircle
} from 'lucide-react';

export default function DataCenter() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [tableData, setTableData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/projects");
      setProjects(res.data);
      if (res.data.length > 0) setSelectedProjectId(res.data[0].id);
      setLoading(false);
    } catch (e) { setLoading(false); }
  };

  useEffect(() => {
    if (selectedProjectId) {
      fetchFiles(selectedProjectId);
      setSelectedFile(null);
      setTableData([]);
    }
  }, [selectedProjectId]);

  const fetchFiles = async (projectId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/projects/${projectId}/files`);
      setFiles(res.data);
    } catch (e) { setFiles([]); }
  };

  const handleFileClick = async (file) => {
    setSelectedFile(file);
    try {
      const res = await axios.get(`http://localhost:5000/api/files/${file.id}/content`);
      setTableData(res.data);
    } catch (e) { setTableData([]); }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedProjectId) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', selectedProjectId);

    try {
      const res = await axios.post("http://localhost:5000/api/files/upload", formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchFiles(selectedProjectId);
      setTableData(res.data.data || []);
      alert("File uploaded successfully");
    } catch (error) {
      console.error(error);
      alert("Upload Failed: " + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if(confirm("Delete this file?")) {
      await axios.delete(`http://localhost:5000/api/files/${id}`);
      setFiles(files.filter(f => f.id !== id));
      if (selectedFile?.id === id) {
        setSelectedFile(null);
        setTableData([]);
      }
    }
  };

  const filteredFiles = files.filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()));

  if (loading) return <div className="h-screen flex items-center justify-center text-slate-500">Loading...</div>;

  return (
    <div className="h-full flex flex-col gap-6 animate-fade-in p-6">
      
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Test Data Center</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage Postman Collections, CSV, and Excel datasets.</p>
        </div>
        <div>
           <input type="file" ref={fileInputRef} className="hidden" accept=".json,.csv,.xlsx" onChange={handleFileChange} />
           <button 
             onClick={() => fileInputRef.current.click()}
             disabled={!selectedProjectId}
             className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow-lg transition ${!selectedProjectId ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'}`}
           >
              <Upload size={18} /> Upload File
           </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)]">
        
        {/* LEFT: FILE EXPLORER */}
        <div className="w-full lg:w-80 flex flex-col gap-4">
           <div className="bg-white dark:bg-[#151521] p-3 rounded-xl border border-slate-200 dark:border-white/5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 block mb-1">Select Project</label>
              <select 
                className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-lg p-2 text-sm font-bold text-slate-700 dark:text-white focus:outline-none"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
              >
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
           </div>

           <div className="bg-white dark:bg-[#151521] rounded-2xl border border-slate-200 dark:border-white/5 flex-1 flex flex-col overflow-hidden">
              <div className="p-4 border-b border-slate-200 dark:border-white/5">
                 <input 
                    type="text" 
                    placeholder="Search files..." 
                    className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                 />
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                 {filteredFiles.map(file => (
                   <div 
                     key={file.id} 
                     onClick={() => handleFileClick(file)}
                     className={`group p-3 rounded-xl cursor-pointer flex items-center justify-between transition-all ${
                       selectedFile?.id === file.id ? 'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200' : 'hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent'
                     }`}
                   >
                     <div className="flex items-center gap-3 overflow-hidden">
                        <div className={`p-2 rounded-lg ${file.type.includes('json') ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'}`}>
                            {file.type.includes('json') ? <FileJson size={18}/> : <FileSpreadsheet size={18}/>}
                        </div>
                        <div className="truncate">
                           <h4 className="text-sm font-semibold truncate text-slate-700 dark:text-slate-200">{file.name}</h4>
                           <p className="text-[10px] text-slate-400">{file.size} • {new Date(file.updatedAt).toLocaleDateString()}</p>
                        </div>
                     </div>
                     <button onClick={(e) => handleDelete(e, file.id)} className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-500 rounded-lg transition"><Trash2 size={14}/></button>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        {/* RIGHT: DATA TABLE */}
        <div className="flex-1 bg-white dark:bg-[#151521] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm flex flex-col overflow-hidden">
          {selectedFile ? (
            <>
              <div className="p-4 border-b border-slate-200 dark:border-white/5 flex justify-between items-center bg-slate-50/50 dark:bg-white/[0.02]">
                 <div className="flex items-center gap-3">
                    <FileText size={18} className="text-slate-400" />
                    <span className="font-mono text-sm font-bold text-slate-700 dark:text-white">{selectedFile.name}</span>
                 </div>
                 <button className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg border border-slate-200 dark:border-white/10 transition">
                    <Download size={14} /> Export
                 </button>
              </div>

              <div className="flex-1 overflow-auto">
                 {tableData.length > 0 ? (
                   <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 dark:bg-white/5 sticky top-0 z-10">
                         <tr>
                            <th className="p-3 text-xs font-bold text-slate-500 uppercase border-b border-slate-200 dark:border-white/10 w-12 text-center">#</th>
                            {Object.keys(tableData[0]).map(key => (
                                <th key={key} className="p-3 text-xs font-bold text-slate-500 uppercase border-b border-slate-200 dark:border-white/10 whitespace-nowrap">
                                    {key}
                                </th>
                            ))}
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                         {tableData.map((row, rowIndex) => (
                           <tr key={rowIndex} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                              <td className="p-3 text-xs font-mono text-slate-400 text-center">{rowIndex + 1}</td>
                              {Object.values(row).map((val, colIndex) => (
                                <td key={colIndex} className="p-3 text-xs font-mono text-slate-600 dark:text-slate-300 border-b border-transparent">
                                   {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                                </td>
                              ))}
                           </tr>
                         ))}
                      </tbody>
                   </table>
                 ) : (
                   <div className="flex flex-col items-center justify-center h-full text-slate-400">
                      <AlertCircle size={40} className="mb-2 opacity-50"/>
                      <p>File is empty or cannot be previewed.</p>
                   </div>
                 )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
               <Database size={64} className="mb-4 opacity-20" />
               <p>Select a file to view content</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}