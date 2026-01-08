import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, FolderKanban, Code, BarChart2, Calendar, 
  Database, Link2, Settings, LogOut, Sun, Moon, Bell 
} from "lucide-react"; 
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

// --- 1. SIDEBAR (Navigation Only) ---
const Sidebar = () => {
  const { pathname } = useLocation();

  // Removed "Settings" from here to move it to top
  const navs = [
    { name: "Dashboard", path: "/", icon: <LayoutDashboard size={20} /> },
    { name: "Workspace", path: "/workspace", icon: <FolderKanban size={20} /> },
    // { name: "Script Explorer", path: "/editor", icon: <Code size={20} /> }, 
    { name: "Scheduler", path: "/scheduler", icon: <Calendar size={20} /> },
    // { name: "Test Data", path: "/datacenter", icon: <Database size={20} /> },
    { name: "Reports", path: "/reports", icon: <BarChart2 size={20} /> }, 
    { name: "Integrations", path: "/integrations", icon: <Link2 size={20} /> },
  ];

  return (
    <div className="w-64 h-screen fixed flex flex-col border-r transition-colors duration-300 z-20
        bg-white border-slate-200 
        dark:bg-[#0B0B15] dark:border-white/5">
        
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-100 dark:border-white/5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg">I</div>
        <div className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
        INSURSA QC
        </div>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 px-4 space-y-1 overflow-y-auto py-6 custom-scrollbar">
        {navs.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 font-medium text-sm ${
              pathname === item.path 
              ? "bg-indigo-50 text-indigo-700 dark:bg-white/5 dark:text-white border-l-4 border-indigo-500 shadow-sm" 
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5"
            }`}
          >
            {item.icon} {item.name}
          </Link>
        ))}
      </div>
    </div>
  );
};

// --- 2. TOP BAR (Theme, Settings, Profile) ---
const TopBar = () => {
  const { logout, user } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);

  return (
    <header className="h-16 px-8 flex items-center justify-between border-b border-slate-200 dark:border-white/5 bg-white dark:bg-[#0B0B15] transition-colors duration-300 sticky top-0 z-10">
      
      {/* Left Side (Empty or Breadcrumbs) */}
      <div></div>

      {/* Right Side: Icons & Profile */}
      <div className="flex items-center gap-4">
        
        {/* Theme Toggle */}
        <button 
            onClick={toggleTheme} 
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition"
            title="Toggle Theme"
        >
            {theme === 'dark' ? <Sun size={20} className="text-yellow-400"/> : <Moon size={20}/>}
        </button>

        {/* Settings Icon */}
        <Link to="/settings" className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition" title="Settings">
            <Settings size={20} />
        </Link>

        {/* Notifications */}
        <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-[#0B0B15]"></span>
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-slate-200 dark:bg-white/10 mx-2"></div>

        {/* Profile Section */}
        <div className="flex items-center gap-3 cursor-pointer group relative">
            <div className="text-right hidden md:block">
                <div className="text-sm font-bold text-slate-800 dark:text-white">{user?.name || "Admin"}</div>
                {/* <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">QA Lead</div> */}
            </div>
            
            <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold border border-indigo-200 dark:border-indigo-500/30">
                {user?.name ? user.name.charAt(0) : "A"}
            </div>

            {/* Logout Dropdown (Appears on Hover) */}
            <div className="absolute top-full right-0 mt-2 w-40 bg-white dark:bg-[#1E1E2D] border border-slate-200 dark:border-white/10 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 z-50">
                <button onClick={logout} className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-slate-50 dark:hover:bg-white/5 rounded-xl font-bold flex items-center gap-2">
                    <LogOut size={16} /> Sign Out
                </button>
            </div>
        </div>

      </div>
    </header>
  );
}

// --- 3. MAIN LAYOUT WRAPPER ---
export default function Layout({ children }) {
  return (
    <div className="flex h-screen bg-slate-50 dark:bg-[#0f111a] transition-colors duration-300 overflow-hidden font-sans">
      
      {/* Sidebar Fixed to Left */}
      <Sidebar />

      {/* Main Content Area (Pushed right by ml-64) */}
      <div className="flex-1 flex flex-col ml-64 h-screen">
        
        {/* Top Header */}
        <TopBar />

        {/* Page Content (Scrollable) */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
          {children}
        </main>
      </div>
    </div>
  );
}