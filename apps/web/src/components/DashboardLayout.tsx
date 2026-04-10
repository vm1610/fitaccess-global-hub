import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { QrCode, Clock, Settings, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const navItems = [
  { to: "/dashboard", label: "Scanner", icon: QrCode, exact: true },
  { to: "/dashboard/activity", label: "Activity Log", icon: Clock },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/partner-login");
  };

  const isActive = (to: string, exact?: boolean) => {
    if (exact) return location.pathname === to;
    return location.pathname.startsWith(to);
  };

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: "#0f172a" }}>
      {/* Sidebar */}
      <aside
        className="w-64 flex-shrink-0 flex flex-col py-8 px-4"
        style={{ backgroundColor: "#1e293b" }}
      >
        {/* Logo */}
        <div className="mb-10 px-2">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            FitAccess
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">
            Partner Portal
          </p>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon, exact }) => {
            const active = isActive(to, exact);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-700"
                }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="mt-auto px-2 pt-6 border-t border-slate-700">
          <p className="text-xs text-slate-500">
            Gym Partner Dashboard
          </p>
          <Link
            to="/"
            className="text-xs text-slate-400 hover:text-white mt-1 inline-block transition-colors"
          >
            Back to main site
          </Link>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-xs text-slate-500 hover:text-red-400 transition-colors mt-2"
          >
            <LogOut className="h-3 w-3" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
};

export default DashboardLayout;
