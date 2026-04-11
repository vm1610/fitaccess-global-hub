import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { QrCode, BarChart3, Settings, LogOut, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const navItems = [
  { to: "/dashboard", label: "Scanner", icon: QrCode, exact: true },
  { to: "/dashboard/activity", label: "Activity Log", icon: BarChart3 },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Check-In Scanner",
  "/dashboard/activity": "Activity Log",
  "/dashboard/settings": "Settings",
};

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data?.user?.email ?? null);
    });
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/partner-login");
  };

  const isActive = (to: string, exact?: boolean) => {
    if (exact) return location.pathname === to;
    return location.pathname.startsWith(to);
  };

  const pageTitle =
    PAGE_TITLES[location.pathname] ??
    Object.entries(PAGE_TITLES).find(([key]) =>
      location.pathname.startsWith(key)
    )?.[1] ??
    "Dashboard";

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: "#0a0f1e" }}>
      {/* Sidebar */}
      <aside
        className="flex-shrink-0 flex flex-col border-r"
        style={{
          width: 240,
          backgroundColor: "#0f172a",
          borderColor: "rgba(255,255,255,0.05)",
        }}
      >
        {/* Logo area */}
        <div
          className="px-5 py-6 border-b"
          style={{ borderColor: "rgba(255,255,255,0.05)" }}
        >
          <div className="flex items-center gap-2.5 mb-0.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "#6366f1" }}
            >
              <QrCode className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              FitAccess
            </span>
          </div>
          <p
            className="text-xs font-medium uppercase tracking-widest mt-1 ml-9"
            style={{ color: "#818cf8" }}
          >
            Partner Portal
          </p>
        </div>

        {/* Gym info */}
        {userEmail && (
          <div
            className="px-5 py-4 border-b"
            style={{ borderColor: "rgba(255,255,255,0.05)" }}
          >
            <p className="text-xs uppercase tracking-wider font-medium mb-1" style={{ color: "#475569" }}>
              Signed in as
            </p>
            <p
              className="text-sm font-medium truncate"
              style={{ color: "#94a3b8" }}
              title={userEmail}
            >
              {userEmail}
            </p>
          </div>
        )}

        {/* Nav */}
        <nav className="flex flex-col gap-0.5 px-3 py-4 flex-1">
          {navItems.map(({ to, label, icon: Icon, exact }) => {
            const active = isActive(to, exact);
            return (
              <Link
                key={to}
                to={to}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  active
                    ? "text-white"
                    : "hover:text-white"
                }`}
                style={
                  active
                    ? { backgroundColor: "rgba(99,102,241,0.15)", color: "#fff" }
                    : { color: "#64748b" }
                }
              >
                {/* Left border indicator for active */}
                {active && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full"
                    style={{ backgroundColor: "#818cf8" }}
                  />
                )}
                <Icon
                  className="h-4 w-4 flex-shrink-0"
                  style={{ color: active ? "#818cf8" : undefined }}
                />
                <span className="flex-1">{label}</span>
                {active && (
                  <ChevronRight
                    className="h-3.5 w-3.5 opacity-50"
                    style={{ color: "#818cf8" }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div
          className="px-5 py-5 border-t"
          style={{ borderColor: "rgba(255,255,255,0.05)" }}
        >
          <p className="text-xs mb-3" style={{ color: "#334155" }}>
            FitAccess &copy; 2026
          </p>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg w-full transition-all duration-150 border"
            style={{
              color: "#f87171",
              borderColor: "rgba(239,68,68,0.2)",
              backgroundColor: "transparent",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                "rgba(239,68,68,0.08)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                "transparent";
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header bar */}
        <header
          className="flex-shrink-0 flex items-center px-8 border-b"
          style={{
            height: 60,
            backgroundColor: "#0f172a",
            borderColor: "rgba(255,255,255,0.05)",
          }}
        >
          <h2 className="text-base font-semibold text-white">{pageTitle}</h2>
        </header>

        {/* Page content */}
        <main
          className="flex-1 overflow-auto"
          style={{ backgroundColor: "#0a0f1e" }}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
