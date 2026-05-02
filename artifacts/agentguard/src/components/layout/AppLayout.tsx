import { Link, useLocation } from "wouter";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { useEffect } from "react";
import {
  LayoutDashboard, List, Settings2, Key, Code2, Award,
  LogOut, Loader2, ChevronRight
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
      <div className="app-light min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="app-light flex min-h-screen w-full bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 flex flex-col border-r border-gray-200 bg-white min-h-screen sticky top-0">
        {/* Logo */}
        <div className="px-4 py-5 border-b border-gray-100">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg flex-shrink-0 flex items-center justify-center" style={{background:"linear-gradient(135deg,hsl(220,20%,12%),hsl(220,22%,16%))"}}>
              <svg width="22" height="22" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 13 C10 11 4 13 2 9 C5 7 10 8 14 13Z" fill="hsl(214,85%,65%)"/>
                <path d="M14 15 C9 14 3 17 1 14 C4 11 10 12 14 15Z" fill="hsl(214,85%,58%)" opacity="0.8"/>
                <path d="M18 13 C22 11 28 13 30 9 C27 7 22 8 18 13Z" fill="#F5821F"/>
                <path d="M18 15 C23 14 29 17 31 14 C28 11 22 12 18 15Z" fill="#F5821F" opacity="0.8"/>
                <path d="M13 16 L11 27 L16 24 L21 27 L19 16 Z" fill="#F5821F"/>
                <path d="M13 11 L13 17 L19 17 L19 11 Q16 9 13 11Z" fill="hsl(214,85%,65%)" opacity="0.9"/>
                <circle cx="16" cy="8" r="3" fill="#F5821F"/>
              </svg>
            </div>
            <span className="font-bold text-base tracking-tight text-gray-900">AgentGuard</span>
          </Link>
        </div>

        {/* Status */}
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
            <span className="text-xs text-emerald-700 font-semibold">Monitoring Active</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <p className="px-2 mb-1.5 text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map(({ href, label, icon: Icon }) => {
                  const active = location === href;
                  return (
                    <Link key={href} href={href}
                      className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-all group ${
                        active
                          ? "bg-orange-50 text-primary border border-orange-100"
                          : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                      }`}>
                      <Icon className={`h-4 w-4 flex-shrink-0 transition-colors ${active ? "text-primary" : "text-gray-400 group-hover:text-gray-600"}`} />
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
        <div className="px-4 py-4 border-t border-gray-100 space-y-3">
          <div className="px-2.5 py-2 rounded-lg bg-gray-50 border border-gray-100">
            <p className="text-xs text-gray-500 truncate">{user.user?.email}</p>
            <p className="text-xs text-gray-400 mt-0.5 truncate">{user.workspace?.name}</p>
          </div>
          <button
            onClick={handleLogout}
            disabled={logout.isPending}
            className="flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-sm text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-all"
          >
            <LogOut className="h-4 w-4" />
            {logout.isPending ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-h-screen overflow-x-hidden bg-gray-50">
        <div className="p-6 lg:p-8 max-w-5xl">
          {children}
        </div>
      </main>
    </div>
  );
}
