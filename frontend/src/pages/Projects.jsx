// // import { useEffect, useState } from "react";
// // import axios from "axios";
// // import { Link } from "react-router-dom";
// // import { Plus, Trash2, Eye } from "lucide-react";

// // export default function Projects() {
// //   const [projects, setProjects] = useState([]);
// //   const [showModal, setShowModal] = useState(false);
// //   const [formData, setFormData] = useState({ name: "", client: "", type: "Web" });

// //   const fetchProjects = () => axios.get("http://localhost:5000/api/projects").then(res => setProjects(res.data));

// //   useEffect(() => { fetchProjects(); }, []);

// //   const handleCreate = async (e) => {
// //     e.preventDefault();
// //     await axios.post("http://localhost:5000/api/projects", formData);
// //     setShowModal(false);
// //     fetchProjects();
// //   };

// //   const handleDelete = async (id) => {
// //       if(confirm("Are you sure?")) {
// //         await axios.delete(`http://localhost:5000/api/projects/${id}`);
// //         fetchProjects();
// //       }
// //   };

// //   return (
// //     <div>
// //       <div className="flex justify-between items-center mb-6">
// //         <h1 className="text-2xl font-bold">Projects</h1>
// //         <button onClick={() => setShowModal(true)} className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-2">
// //             <Plus size={18} /> New Project
// //         </button>
// //       </div>

// //       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
// //         {projects.map((p) => (
// //             <div key={p.id} className="glass-card p-5 hover:shadow-xl transition relative">
// //                 <div className="flex justify-between items-start">
// //                     <span className={`px-2 py-1 text-xs rounded ${p.type === 'Web' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>{p.type}</span>
// //                     <button onClick={() => handleDelete(p.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={18}/></button>
// //                 </div>
// //                 <h2 className="text-xl font-bold mt-2">{p.name}</h2>
// //                 <p className="text-sm text-slate-500 mb-4">Client: {p.client}</p>
                
// //                 <div className="flex justify-between items-center mt-4 pt-4 border-t">
// //                     <span className="text-sm text-slate-500">Status: {p.status}</span>
// //                     <Link to={`/projects/${p.id}`} className="text-indigo-600 flex items-center gap-1 text-sm font-semibold">
// //                         View Details <Eye size={16}/>
// //                     </Link>
// //                 </div>
// //             </div>
// //         ))}
// //       </div>

// //       {showModal && (
// //         <div className="fixed inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
// //             <form onSubmit={handleCreate} className="bg-white p-6 rounded-lg w-96">
// //                 <h2 className="text-xl font-bold mb-4">Add Project</h2>
// //                 <input className="w-full p-2 border rounded mb-3" placeholder="Project Name" onChange={e => setFormData({...formData, name: e.target.value})} required />
// //                 <input className="w-full p-2 border rounded mb-3" placeholder="Client Name" onChange={e => setFormData({...formData, client: e.target.value})} required />
// //                 <select className="w-full p-2 border rounded mb-4" onChange={e => setFormData({...formData, type: e.target.value})}>
// //                     <option value="Web">Web Automation</option>
// //                     <option value="API">API Testing</option>
// //                     <option value="Mobile">Mobile App</option>
// //                 </select>
// //                 <div className="flex justify-end gap-2">
// //                     <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600">Cancel</button>
// //                     <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Save</button>
// //                 </div>
// //             </form>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// import { useEffect, useState } from "react";
// import axios from "axios";
// import { Link } from "react-router-dom";
// import { Plus, Trash2, Eye, Folder, Globe, Smartphone, Server } from "lucide-react";

// export default function Projects() {
//   const [projects, setProjects] = useState([]);
//   const [showModal, setShowModal] = useState(false);
//   const [formData, setFormData] = useState({ name: "", client: "", type: "Web" });

//   useEffect(() => { axios.get("http://localhost:5000/api/projects").then(res => setProjects(res.data)); }, []);

//   const handleCreate = async (e) => {
//     e.preventDefault();
//     await axios.post("http://localhost:5000/api/projects", formData);
//     setShowModal(false);
//     window.location.reload(); 
//   };

//   const handleDelete = async (id) => {
//       if(confirm("Delete this project?")) {
//         await axios.delete(`http://localhost:5000/api/projects/${id}`);
//         window.location.reload();
//       }
//   };

//   return (
//     <div className="p-8 max-w-7xl mx-auto min-h-screen text-slate-800 dark:text-slate-200">
//       <div className="flex justify-between items-center mb-10">
//         <div>
//             <h1 className="text-4xl font-bold heading-gradient">Active Projects</h1>
//             <p className="text-slate-500 dark:text-slate-400 mt-2">Manage your automation suites</p>
//         </div>
//         <button onClick={() => setShowModal(true)} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:-translate-y-1 transition">
//             <Plus size={20} /> New Project
//         </button>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {projects.map((p) => (
//             <div key={p.id} className="group glass-card p-6 hover:-translate-y-1 transition-transform relative overflow-hidden">
//                 <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-500"></div>
//                 <div className="flex justify-between items-start mb-4">
//                     <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-2 bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
//                         {p.type === 'Web' ? <Globe size={14}/> : <Server size={14}/>} {p.type}
//                     </span>
//                     <button onClick={() => handleDelete(p.id)} className="text-slate-400 hover:text-red-500 p-2"><Trash2 size={18}/></button>
//                 </div>
//                 <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">{p.name}</h2>
//                 <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Client: {p.client}</p>
//                 <div className="flex gap-4 mb-6 pt-4 border-t border-slate-100 dark:border-white/5">
//                     <div><p className="text-xs text-slate-400 uppercase">Status</p><p className="text-sm font-semibold text-emerald-500">{p.status}</p></div>
//                     <div><p className="text-xs text-slate-400 uppercase">Suites</p><p className="text-sm font-semibold text-slate-800 dark:text-white">{p.testSuites?.length || 0}</p></div>
//                 </div>
//                 <Link to={`/projects/${p.id}`} className="block w-full text-center bg-slate-100 dark:bg-white/5 hover:bg-indigo-600 hover:text-white text-slate-600 dark:text-slate-300 py-3 rounded-xl font-bold transition flex justify-center items-center gap-2">
//                     Open Dashboard <Eye size={18}/>
//                 </Link>
//             </div>
//         ))}
//       </div>

//       {showModal && (
//         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
//             <div className="glass-card p-8 w-96">
//                 <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Create New Project</h2>
//                 <form onSubmit={handleCreate} className="space-y-4">
//                     <input className="input-field" placeholder="Project Name" onChange={e => setFormData({...formData, name: e.target.value})} required />
//                     <input className="input-field" placeholder="Client Name" onChange={e => setFormData({...formData, client: e.target.value})} required />
//                     <select className="input-field" onChange={e => setFormData({...formData, type: e.target.value})}>
//                         <option value="Web">Web</option><option value="API">API</option><option value="Mobile">Mobile</option>
//                     </select>
//                     <div className="flex justify-end gap-3 mt-6">
//                         <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-500">Cancel</button>
//                         <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold">Create</button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//       )}
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Plus, Trash2, Eye, Folder, Globe, Smartphone, Server, LayoutGrid, List } from "lucide-react";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState("list"); // Default to 'list' view
  const [formData, setFormData] = useState({ name: "", client: "", type: "Web" });

  const fetchProjects = () => axios.get("http://localhost:5000/api/projects").then(res => setProjects(res.data));

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await axios.post("http://localhost:5000/api/projects", formData);
    setShowModal(false);
    fetchProjects();
  };

  const handleDelete = async (id) => {
      if(confirm("Delete this project? This cannot be undone.")) {
        await axios.delete(`http://localhost:5000/api/projects/${id}`);
        fetchProjects();
      }
  };

  // Helper for Icons
  const getTypeIcon = (type) => {
      if (type === 'Web') return <Globe size={16}/>;
      if (type === 'Mobile') return <Smartphone size={16}/>;
      if (type === 'API') return <Server size={16}/>;
      return <Folder size={16}/>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen text-slate-800 dark:text-slate-200">
      
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
            <h1 className="text-4xl font-bold heading-gradient">Active Projects</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Manage your automation suites</p>
        </div>

        <div className="flex items-center gap-4">
            {/* View Toggle Buttons */}
            <div className="bg-slate-200 dark:bg-white/10 p-1 rounded-lg flex">
                <button 
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-md transition ${viewMode === 'grid' ? 'bg-white dark:bg-slate-800 shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                    <LayoutGrid size={20}/>
                </button>
                <button 
                    onClick={() => setViewMode("list")}
                    className={`p-2 rounded-md transition ${viewMode === 'list' ? 'bg-white dark:bg-slate-800 shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                    <List size={20}/>
                </button>
            </div>

            <button 
                onClick={() => setShowModal(true)} 
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:-translate-y-1 transition"
            >
                <Plus size={20} /> New Project
            </button>
        </div>
      </div>

      {/* --- CONTENT AREA --- */}
      {projects.length === 0 ? (
           <div className="col-span-full text-center py-20 opacity-50">
                <Folder size={64} className="mx-auto mb-4 text-slate-400"/>
                <p>No projects found. Create one to get started.</p>
           </div>
      ) : viewMode === "grid" ? (
        
        // --- GRID VIEW (Original) ---
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p) => (
                <div key={p.id} className="group glass-card p-6 hover:-translate-y-1 transition-transform relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-2 border ${
                            p.type === 'Web' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20' : 
                            p.type === 'API' ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20' : 
                            'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                        }`}>
                            {getTypeIcon(p.type)} {p.type}
                        </span>
                        <button onClick={() => handleDelete(p.id)} className="text-slate-400 hover:text-red-500 p-2"><Trash2 size={18}/></button>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">{p.name}</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Client: {p.client}</p>
                    <div className="flex gap-4 mb-6 pt-4 border-t border-slate-100 dark:border-white/5">
                        <div><p className="text-xs text-slate-400 uppercase">Status</p><p className="text-sm font-semibold text-emerald-500">{p.status}</p></div>
                        <div><p className="text-xs text-slate-400 uppercase">Suites</p><p className="text-sm font-semibold text-slate-800 dark:text-white">{p.testSuites?.length || 0}</p></div>
                    </div>
                    <Link to={`/projects/${p.id}`} className="block w-full text-center bg-slate-100 dark:bg-white/5 hover:bg-indigo-600 hover:text-white text-slate-600 dark:text-slate-300 py-3 rounded-xl font-bold transition flex justify-center items-center gap-2">
                        Open Dashboard <Eye size={18}/>
                    </Link>
                </div>
            ))}
        </div>

      ) : (

        // --- LIST VIEW (New Table) ---
        <div className="glass-card overflow-hidden">
            <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-xs uppercase font-bold tracking-wider">
                    <tr>
                        <th className="p-5">Project Name</th>
                        <th className="p-5">Client</th>
                        <th className="p-5">Type</th>
                        <th className="p-5">Status</th>
                        <th className="p-5">Test Suites</th>
                        <th className="p-5 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                    {projects.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition">
                            <td className="p-5 font-bold text-slate-800 dark:text-white">
                                <Link to={`/projects/${p.id}`} className="hover:text-indigo-500 flex items-center gap-2">
                                    {p.name}
                                </Link>
                            </td>
                            <td className="p-5 text-slate-600 dark:text-slate-300">{p.client}</td>
                            <td className="p-5">
                                <span className={`inline-flex items-center gap-2 px-2 py-1 rounded-md text-xs font-bold border ${
                                     p.type === 'Web' ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20' : 
                                     p.type === 'API' ? 'bg-purple-50 text-purple-600 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20' : 
                                     'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                                }`}>
                                    {getTypeIcon(p.type)} {p.type}
                                </span>
                            </td>
                            <td className="p-5">
                                <span className="text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-1">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> {p.status}
                                </span>
                            </td>
                            <td className="p-5 text-slate-600 dark:text-slate-300">
                                {p.testSuites?.length || 0} Suites
                            </td>
                            <td className="p-5 flex justify-end gap-2">
                                <Link to={`/projects/${p.id}`} className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 rounded-lg transition" title="Open Dashboard">
                                    <Eye size={18}/>
                                </Link>
                                <button onClick={() => handleDelete(p.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-lg transition" title="Delete">
                                    <Trash2 size={18}/>
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      )}

      {/* --- MODAL (Create Project) --- */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="glass-card p-8 w-96">
                <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Create New Project</h2>
                <form onSubmit={handleCreate} className="space-y-4">
                    <input className="input-field" placeholder="Project Name" onChange={e => setFormData({...formData, name: e.target.value})} required />
                    <input className="input-field" placeholder="Client Name" onChange={e => setFormData({...formData, client: e.target.value})} required />
                    <select className="input-field" onChange={e => setFormData({...formData, type: e.target.value})}>
                        <option value="Web">Web</option><option value="API">API</option><option value="Mobile">Mobile</option>
                    </select>
                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-500">Cancel</button>
                        <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold">Create</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}