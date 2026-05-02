import { Link, useLocation } from "wouter";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { useEffect } from "react";
import {
  LayoutDashboard, List, Settings2, Key, Code2, Award,
  LogOut, Loader2, Shield
} from "lucide-react";
import { toast } from "sonner";

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/logs", label: "Action Logs", icon: List },
    ],
  },
  {
    label: "Configuration",
    items: [
      { href: "/rules", label: "Security Rules", icon: Settings2 },
      { href: "/api-keys", label: "API Keys", icon: Key },
      { href: "/settings", label: "Settings", icon: Settings2 },
    ],
  },
  {
    label: "Integration",
    items: [
      { href: "/sdk", label: "Python SDK", icon: Code2 },
      { href: "/certificates", label: "Certificates", icon: Award },
    ],
  },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: user, isLoading, isError } = useGetMe();
  const logout = useLogout();

  useEffect(() => {
    if (isError) setLocation("/login");
  }, [isError, setLocation]);

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => setLocation("/"),
      onError: () => toast.error("Failed to log out"),
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 flex flex-col min-h-screen sticky top-0"
        style={{ background: "hsl(240 25% 4%)", borderRight: "1px solid hsl(240 15% 10%)" }}>

        {/* Logo */}
        <div className="px-4 py-5" style={{ borderBottom: "1px solid hsl(240 15% 10%)" }}>
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg overflow-hidden flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #c45e0a, #F5821F)", boxShadow: "0 0 16px hsl(28 91% 54% / 0.4)" }}>
              <img src="/logos/agentguard-logo-icon.png" alt="AgentGuard"
                className="h-full w-full object-cover mix-blend-luminosity"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            </div>
            <span className="font-display font-bold text-base tracking-tight text-white">AgentGuard</span>
          </Link>
        </div>

        {/* Monitoring Status */}
        <div className="px-4 py-3" style={{ borderBottom: "1px solid hsl(240 15% 10%)" }}>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg"
            style={{ background: "hsl(142 71% 45% / 0.08)", border: "1px solid hsl(142 71% 45% / 0.2)" }}>
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-glow flex-shrink-0"
              style={{ boxShadow: "0 0 6px hsl(142 71% 45% / 0.8)" }} />
            <span className="text-xs font-semibold" style={{ color: "hsl(142 71% 60%)" }}>Monitoring Active</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <p className="px-2 mb-2 text-[10px] font-bold tracking-widest uppercase"
                style={{ color: "hsl(215 16% 35%)" }}>
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map(({ href, label, icon: Icon }) => {
                  const active = location === href;
                  return (
                    <Link key={href} href={href}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all group relative ${
                        active ? "text-white" : "hover:text-white"
                      }`}
                      style={active ? {
                        background: "hsl(240 15% 12%)",
                        borderLeft: "2px solid hsl(28 91% 54%)",
                        color: "white",
                      } : {
                        color: "hsl(215 16% 48%)",
                        paddingLeft: "14px",
                      }}>
                      <Icon className={`h-4 w-4 flex-shrink-0 transition-colors ${
                        active ? "text-primary" : "group-hover:text-white"
                      }`} style={active ? { color: "hsl(28 91% 54%)" } : {}} />
                      <span className="flex-1">{label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 space-y-3" style={{ borderTop: "1px solid hsl(240 15% 10%)" }}>
          <div className="px-3 py-2 rounded-lg" style={{ background: "hsl(240 15% 10%)" }}>
            <p className="text-xs truncate" style={{ color: "hsl(215 16% 55%)" }}>{user.user?.email}</p>
            <p className="text-xs mt-0.5 truncate" style={{ color: "hsl(215 16% 35%)" }}>{user.workspace?.name}</p>
          </div>
          <button
            onClick={handleLogout}
            disabled={logout.isPending}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm transition-all hover:bg-white/5"
            style={{ color: "hsl(215 16% 48%)" }}>
            <LogOut className="h-4 w-4" />
            {logout.isPending ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-h-screen overflow-x-hidden bg-background">
        <div className="p-6 lg:p-8 max-w-5xl">
          {children}
        </div>
      </main>
    </div>
  );
}
