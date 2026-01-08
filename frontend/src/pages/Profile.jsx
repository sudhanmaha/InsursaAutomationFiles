// import { useContext, useState, useEffect } from "react";
// import { AuthContext } from "../context/AuthContext";
// import axios from "axios";
// import { User, Mail, Shield, Briefcase, Award, Edit2, Save, X } from "lucide-react";

// export default function Profile() {
//   const { user, logout } = useContext(AuthContext); 
  
//   // 1. STATS STATE (To show real numbers)
//   const [stats, setStats] = useState({ totalProjects: 0, totalTests: 0, passed: 0, passRate: 0 });
  
//   // 2. EDITING STATE (To toggle the form)
//   const [isEditing, setIsEditing] = useState(false);
//   const [formData, setFormData] = useState({
//     name: user?.name || "",
//     role: user?.role || "Test Engineer",
//     email: user?.email || "",
//     skills: user?.skills?.join(", ") || "Selenium, Java, API Testing"
//   });

//   // Fetch Real Dashboard Stats
//   useEffect(() => {
//     axios.get("http://localhost:5000/api/stats")
//       .then(res => setStats(res.data))
//       .catch(err => console.error("Error fetching stats:", err));
//   }, []);

//   // Update form if user data loads late
//   useEffect(() => {
//     if(user) {
//         setFormData({
//             name: user.name,
//             role: user.role,
//             email: user.email,
//             skills: user.skills ? user.skills.join(", ") : "Selenium, Java, Manual Testing"
//         });
//     }
//   }, [user]);

//   // Handle "Save" Action
//   const handleSave = async () => {
//       try {
//           // Convert string "Java, React" -> Array ["Java", "React"]
//           const updatedSkills = formData.skills.split(",").map(s => s.trim());
//           const payload = { ...formData, skills: updatedSkills };
          
//           // Send to Backend
//           const res = await axios.put(`http://localhost:5000/api/users/${user.id}`, payload);
          
//           // Update Browser Memory (So refresh remembers changes)
//           const updatedUser = { ...user, ...res.data };
//           localStorage.setItem("user", JSON.stringify(updatedUser));
          
//           setIsEditing(false);
//           alert("Profile Updated Successfully! (Refresh page to see changes in sidebar)");
//       } catch (err) {
//           alert("Failed to update. Is Backend running?");
//       }
//   };

//   if (!user) return <div className="p-10 text-center">Loading Profile...</div>;

//   return (
//     <div className="p-6 max-w-5xl mx-auto">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-3xl font-bold text-slate-800">User Profile</h1>
//         <button onClick={logout} className="px-5 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 font-bold transition text-sm">
//             Logout
//         </button>
//       </div>
      
//       {/* --- Main Profile Card --- */}
//       <div className="glass-card p-8 flex flex-col md:flex-row items-start gap-8 mb-8 border-l-4 border-indigo-600 relative">
        
//         {/* --- EDIT BUTTON (New Feature) --- */}
//         <button 
//             onClick={() => setIsEditing(!isEditing)} 
//             className="absolute top-4 right-4 text-slate-400 hover:text-indigo-600 p-2 hover:bg-slate-100 rounded-full transition"
//             title="Edit Profile"
//         >
//             {isEditing ? <X size={24}/> : <Edit2 size={20}/>}
//         </button>

//         {/* Avatar */}
//         <div className="w-32 h-32 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-lg shrink-0">
//           {formData.name.charAt(0).toUpperCase()}
//         </div>

//         {/* User Details Area */}
//         <div className="flex-1 w-full space-y-4">
//             {isEditing ? (
//                 // --- EDIT MODE (Inputs) ---
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in">
//                     <div>
//                         <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
//                         <input className="w-full p-2 border rounded" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
//                     </div>
//                     <div>
//                         <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Role</label>
//                         <select className="w-full p-2 border rounded" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
//                             <option>Admin</option>
//                             <option>Test Engineer</option>
//                             <option>Manager</option>
//                         </select>
//                     </div>
//                     <div className="col-span-2">
//                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Skills (Comma separated)</label>
//                          <input className="w-full p-2 border rounded" value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})} />
//                     </div>
//                     <button onClick={handleSave} className="bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2 w-fit mt-2 font-bold shadow hover:bg-green-700">
//                         <Save size={18}/> Save Changes
//                     </button>
//                 </div>
//             ) : (
//                 // --- VIEW MODE (Text) ---
//                 <div>
//                     <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
//                         {formData.name}
//                         <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full border border-indigo-200 uppercase font-bold tracking-wider">
//                             {formData.role}
//                         </span>
//                     </h2>
//                     <p className="text-slate-500 font-medium mb-4 flex items-center gap-2">
//                         <Mail size={16}/> {formData.email}
//                     </p>
                    
//                     <div className="flex flex-wrap gap-2 mt-4">
//                         {formData.skills.split(",").map((skill, i) => (
//                             <span key={i} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-md text-sm font-semibold border border-slate-200">
//                                 {skill.trim()}
//                             </span>
//                         ))}
//                     </div>
//                 </div>
//             )}
//         </div>
//       </div>

//       {/* --- Real Stats Grid --- */}
//       {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//           <div className="glass-card p-6 flex items-center gap-4 hover:scale-105 transition">
//               <div className="p-3 bg-blue-100 text-blue-600 rounded-lg"><Briefcase size={24}/></div>
//               <div>
//                   <p className="text-slate-500 text-sm">Total Projects</p>
//                   <p className="text-2xl font-bold">{stats.totalProjects}</p>
//               </div>
//           </div>
//           <div className="glass-card p-6 flex items-center gap-4 hover:scale-105 transition">
//               <div className="p-3 bg-purple-100 text-purple-600 rounded-lg"><Shield size={24}/></div>
//               <div>
//                   <p className="text-slate-500 text-sm">Total Tests</p>
//                   <p className="text-2xl font-bold">{stats.totalTests}</p>
//               </div>
//           </div>
//           <div className="glass-card p-6 flex items-center gap-4 hover:scale-105 transition">
//               <div className="p-3 bg-green-100 text-green-600 rounded-lg"><Award size={24}/></div>
//               <div>
//                   <p className="text-slate-500 text-sm">Pass Rate</p>
//                   <p className="text-2xl font-bold">{stats.passRate}%</p>
//               </div>
//           </div>
//       </div> */}
//     </div>
//   );
// }


import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import { User, Mail, Shield, Briefcase, Award, Edit2, Save, X } from "lucide-react";

export default function Profile() {
  const { user, logout } = useContext(AuthContext); 
  const [stats, setStats] = useState({ totalProjects: 0, totalTests: 0, passed: 0, passRate: 0 });
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: user?.name || "", role: user?.role || "", email: user?.email || "", skills: user?.skills?.join(", ") || "" });

  useEffect(() => { axios.get("http://localhost:5000/api/stats").then(res => setStats(res.data)); }, []);
  
  const handleSave = async () => {
      const updatedSkills = formData.skills.split(",").map(s => s.trim());
      const res = await axios.put(`http://localhost:5000/api/users/${user.id}`, { ...formData, skills: updatedSkills });
      localStorage.setItem("user", JSON.stringify({ ...user, ...res.data }));
      setIsEditing(false);
      window.location.reload();
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto text-slate-800 dark:text-slate-200">
      <div className="flex justify-between items-center mb-10">
        <div><h1 className="text-4xl font-bold heading-gradient">Identity Hub</h1><p className="text-slate-500 dark:text-slate-400 mt-2">Manage your credentials</p></div>
        <button onClick={logout} className="px-5 py-2 border border-red-200 dark:border-red-500/30 text-red-500 font-bold rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10">Sign Out</button>
      </div>
      
      <div className="glass-card p-8 mb-8 relative flex flex-col md:flex-row gap-8 items-start">
        <button onClick={() => setIsEditing(!isEditing)} className="absolute top-4 right-4 text-slate-400 hover:text-indigo-500">{isEditing ? <X/> : <Edit2/>}</button>
        <div className="w-32 h-32 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-lg shrink-0">{formData.name.charAt(0)}</div>
        
        <div className="flex-1 w-full space-y-4">
            {isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    <select className="input-field" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}><option>Admin</option><option>Tester</option></select>
                    <input className="input-field col-span-2" value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})} />
                    <button onClick={handleSave} className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2"><Save size={18}/> Save</button>
                </div>
            ) : (
                <div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">{formData.name} <span className="text-xs bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 px-3 py-1 rounded-lg border border-indigo-200 dark:border-indigo-500/30 uppercase font-bold">{formData.role}</span></h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mb-4 flex items-center gap-2"><Mail size={16}/> {formData.email}</p>
                    <div className="flex flex-wrap gap-2">{formData.skills.split(",").map((s, i) => <span key={i} className="px-3 py-1 bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 rounded-md text-sm font-semibold">{s.trim()}</span>)}</div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}