import React, { useState } from 'react';
import { 
  User, Lock, Bell, Shield, Users, Save, Mail, 
  Moon, Sun, Globe, Smartphone, Key 
} from 'lucide-react';

/* --- SUB-COMPONENTS --- */
const Section = ({ title, icon: Icon, children }) => (
  <div className="bg-white dark:bg-[#151521] rounded-2xl border border-slate-200 dark:border-white/5 p-6 mb-6 shadow-sm">
    <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-white/5 pb-4">
      <div className="p-2 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg text-indigo-600 dark:text-indigo-400">
        <Icon size={20} />
      </div>
      <h2 className="text-lg font-bold text-slate-800 dark:text-white">{title}</h2>
    </div>
    {children}
  </div>
);

const InputGroup = ({ label, type = "text", placeholder, defaultValue }) => (
  <div className="mb-4">
    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">{label}</label>
    <input 
      type={type} 
      defaultValue={defaultValue}
      placeholder={placeholder}
      className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition" 
    />
  </div>
);

const Toggle = ({ label, description, defaultChecked }) => (
  <div className="flex items-center justify-between py-3">
    <div>
      <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">{label}</h4>
      <p className="text-xs text-slate-500">{description}</p>
    </div>
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" defaultChecked={defaultChecked} className="sr-only peer" />
      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
    </label>
  </div>
);

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'team', label: 'Team Members', icon: Users },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'system', label: 'System', icon: Globe },
  ];

  return (
    <div className="h-full flex flex-col gap-6 animate-fade-in">
      
      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400">Manage your account preferences and workspace configuration.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* SIDEBAR TABS */}
        <div className="w-full lg:w-64 flex flex-col gap-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.id 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                : 'bg-white dark:bg-[#151521] text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent'
              }`}
            >
              <tab.icon size={18} /> {tab.label}
            </button>
          ))}
        </div>

        {/* CONTENT AREA */}
        <div className="flex-1">
          
          {activeTab === 'profile' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              <Section title="Personal Information" icon={User}>
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center text-2xl text-white font-bold shadow-lg">
                    A
                  </div>
                  <div>
                    <button className="bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 px-4 py-2 rounded-lg text-sm font-bold text-slate-700 dark:text-white hover:bg-slate-50 transition">
                      Change Avatar
                    </button>
                    <p className="text-xs text-slate-400 mt-2">JPG, GIF or PNG. Max size 800K</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputGroup label="Full Name" defaultValue="Admin User" />
                  <InputGroup label="Email Address" defaultValue="admin@insursa.com" />
                  <InputGroup label="Job Title" defaultValue="Senior QA Engineer" />
                  <InputGroup label="Phone Number" defaultValue="+1 (555) 000-0000" />
                </div>
              </Section>
              <div className="flex justify-end">
                <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition transform active:scale-95">
                   <Save size={18} /> Save Changes
                </button>
              </div>
            </div>
          )}

          {activeTab === 'team' && (
            <Section title="Team Management" icon={Users}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/5">
                    <tr>
                      <th className="p-3 font-bold text-slate-500">User</th>
                      <th className="p-3 font-bold text-slate-500">Role</th>
                      <th className="p-3 font-bold text-slate-500">Status</th>
                      <th className="p-3 font-bold text-slate-500 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {[
                      { name: 'Admin User', email: 'admin@test.com', role: 'Owner', status: 'Active' },
                      { name: 'Sarah Smith', email: 'sarah@test.com', role: 'Editor', status: 'Active' },
                      { name: 'John Doe', email: 'john@test.com', role: 'Viewer', status: 'Inactive' },
                    ].map((u, i) => (
                      <tr key={i} className="group hover:bg-slate-50 dark:hover:bg-white/5">
                        <td className="p-3">
                          <div className="font-bold text-slate-700 dark:text-white">{u.name}</div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300">{u.role}</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                            u.status === 'Active' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button className="text-indigo-600 hover:underline font-bold text-xs">Edit</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button className="mt-4 w-full py-2 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-xl text-slate-400 font-bold hover:border-indigo-400 hover:text-indigo-500 transition">
                + Invite New Member
              </button>
            </Section>
          )}

          {activeTab === 'security' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
               <Section title="Password & Authentication" icon={Lock}>
                  <InputGroup label="Current Password" type="password" placeholder="••••••••" />
                  <div className="grid grid-cols-2 gap-4">
                    <InputGroup label="New Password" type="password" placeholder="••••••••" />
                    <InputGroup label="Confirm Password" type="password" placeholder="••••••••" />
                  </div>
               </Section>
               <Section title="API Access" icon={Key}>
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-black/20 rounded-xl border border-slate-200 dark:border-white/10">
                    <div>
                      <h4 className="font-bold text-slate-700 dark:text-white">Personal API Token</h4>
                      <p className="text-xs font-mono text-slate-500 mt-1">pk_live_51H...</p>
                    </div>
                    <button className="text-xs font-bold bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition">
                      Regenerate
                    </button>
                  </div>
               </Section>
             </div>
          )}
          
          {activeTab === 'system' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
               <Section title="Notification Preferences" icon={Bell}>
                 <Toggle label="Email Notifications" description="Receive daily summaries of test runs." defaultChecked />
                 <Toggle label="Slack Alerts" description="Get instant alerts for critical failures." defaultChecked />
                 <Toggle label="Browser Push" description="Show popup when a test suite finishes." />
               </Section>
               <Section title="Appearance" icon={Moon}>
                 <Toggle label="Dark Mode" description="Use dark theme by default." defaultChecked />
                 <Toggle label="Compact View" description="Decrease padding in tables and lists." />
               </Section>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}