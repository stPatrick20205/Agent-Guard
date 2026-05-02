import { Link, useLocation } from "wouter";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { useEffect } from "react";
import {
  LayoutDashboard, List, Settings2, Key, Code2, Award,
  LogOut, Loader2, Shield, ChevronRight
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
      <aside className="w-56 flex-shrink-0 flex flex-col border-r border-white/6 bg-[hsl(220,20%,6%)] min-h-screen sticky top-0">
        {/* Logo */}
        <div className="px-4 py-5 border-b border-white/5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <Shield className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-base tracking-tight">AgentGuard</span>
          </Link>
        </div>

        {/* Status */}
        <div className="px-4 py-3 border-b border-white/5">
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-500/8 border border-emerald-500/15">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
            <span className="text-xs text-emerald-400 font-semibold">Monitoring Active</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <p className="px-2 mb-1.5 text-[10px] font-bold tracking-widest text-muted-foreground/50 uppercase">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map(({ href, label, icon: Icon }) => {
                  const active = location === href;
                  return (
                    <Link key={href} href={href}
                      className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-all group ${
                        active
                          ? "bg-primary/15 text-primary"
                          : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                      }`}>
                      <Icon className={`h-4 w-4 flex-shrink-0 transition-colors ${active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
                      <span className="flex-1">{label}</span>
                      {active && <ChevronRight className="h-3 w-3 text-primary opacity-60" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-white/5 space-y-3">
          <div className="px-2.5 py-2 rounded-lg bg-white/4">
            <p className="text-xs text-muted-foreground truncate">{user.user?.email}</p>
            <p className="text-xs text-muted-foreground/50 mt-0.5 truncate">{user.workspace?.name}</p>
          </div>
          <button
            onClick={handleLogout}
            disabled={logout.isPending}
            className="flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all"
          >
            <LogOut className="h-4 w-4" />
            {logout.isPending ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-h-screen overflow-x-hidden">
        <div className="p-6 lg:p-8 max-w-5xl">
          {children}
        </div>
      </main>
    </div>
  );
}
