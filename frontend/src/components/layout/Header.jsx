import React from "react";
import { useAuth } from "../../context/AuthContext";
import { Bell, User, Menu, Search } from "lucide-react";

const Header = ({ toggleSidebar }) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full h-16 border-b border-slate-200/60 bg-white/60 backdrop-blur-xl supports-[backdrop-filter]:bg-white/50">
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSidebar}
            className="md:hidden btn-icon"
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>
          <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100/80 border border-slate-200/60 text-slate-400 w-64">
            <Search size={16} />
            <span className="text-sm">Search...</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="relative btn-icon group"
            aria-label="Notifications"
          >
            <Bell size={18} strokeWidth={2} className="group-hover:scale-105 transition-transform duration-200" />
            <span
              className="absolute top-2 right-2 w-2 h-2 rounded-full ring-2 ring-white"
              style={{ background: "linear-gradient(135deg, #06b6d4, #10b981)" }}
            />
          </button>

          <div className="flex items-center gap-3 pl-3 ml-1 border-l border-slate-200/80">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-md"
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                boxShadow: "0 4px 12px -2px rgba(99, 102, 241, 0.4)",
              }}
            >
              <User size={16} strokeWidth={2.5} />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-900 leading-tight">
                {user?.username || "User"}
              </p>
              <p className="text-xs text-slate-500 leading-tight truncate max-w-[180px]">
                {user?.email || "user@example.com"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
