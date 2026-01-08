import { Search, Bell, Settings } from "lucide-react";

export default function Navbar({ user }) {
  return (
    <div className="h-16 fixed top-0 right-0 left-64 z-20 flex items-center justify-between px-8 
                    bg-[#0F0F17]/80 backdrop-blur-md border-b border-white/5">
      
      {/* LEFT: Breadcrumb / Title */}
      <div className="flex items-center gap-2">
        <span className="text-slate-500 font-medium">App</span>
        <span className="text-slate-700">/</span>
        <span className="text-white font-semibold tracking-wide">Dashboard</span>
      </div>

      {/* MIDDLE: Search */}
      <div className="flex-1 max-w-lg mx-12 relative hidden md:block">
        <Search className="absolute left-3 top-2.5 text-slate-500" size={18} />
        <input 
          type="text" 
          placeholder="Search projects, scripts, reports..." 
          className="w-full pl-10 pr-4 py-2 rounded-xl text-sm glass-input focus:outline-none"
        />
      </div>

      {/* RIGHT: Actions */}
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-slate-400 hover:text-white transition">
          <Bell size={20} />
          {/* Notification Dot */}
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-premium-fail rounded-full animate-pulse shadow-[0_0_8px_#FF4A4A]"></span>
        </button>
        <button className="p-2 text-slate-400 hover:text-white transition hover:rotate-45 duration-300">
          <Settings size={20} />
        </button>
        
        {/* Profile */}
        <div className="flex items-center gap-3 pl-4 border-l border-white/10">
            <div className="text-right hidden lg:block">
                <p className="text-sm font-bold text-white leading-none">{user?.name || 'Admin User'}</p>
                <p className="text-[10px] text-premium-neon uppercase tracking-wider mt-1 font-bold">{user?.role || 'Lead QA'}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-premium-purple to-premium-indigo flex items-center justify-center text-white font-bold shadow-lg shadow-premium-purple/30 border border-white/10">
                {user?.name?.charAt(0) || 'A'}
            </div>
        </div>
      </div>
    </div>
  );
}