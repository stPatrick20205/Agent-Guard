import { Link, useLocation } from "wouter";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, List, Settings2, Key, Code2, Award, Boxes,
  LogOut, Loader2, Menu, X, Crown, BadgeCheck
} from "lucide-react";
import { toast } from "sonner";

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/apps", label: "Apps", icon: Boxes },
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
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (isError) setLocation("/login");
  }, [isError, setLocation]);

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
  }, [location]);

  // Lock body scroll when drawer open
  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [drawerOpen]);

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

  const sidebarContent = (
    <>
      {/* Logo + Monitoring Status (combined, compact) */}
      <div className="px-4 py-3 flex items-center justify-between gap-2" style={{ borderBottom: "1px solid hsl(240 15% 10%)" }}>
        <Link href="/" className="flex items-center min-w-0">
          <img
            src="/logos/agentguard-lockup-white.svg"
            alt="AgentGuard"
            className="h-7 w-auto block"
          />
        </Link>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md flex-shrink-0"
          style={{ background: "hsl(142 71% 45% / 0.08)", border: "1px solid hsl(142 71% 45% / 0.2)" }}
          title="Monitoring Active">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-glow"
            style={{ boxShadow: "0 0 6px hsl(142 71% 45% / 0.8)" }} />
          <span className="text-[10px] font-semibold hidden xl:inline" style={{ color: "hsl(142 71% 60%)" }}>Live</span>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden h-8 w-8 rounded-lg flex items-center justify-center hover:bg-white/5 text-muted-foreground"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 space-y-3 overflow-y-auto">
        {user.user?.isAdmin && (
          <div>
            <p className="px-2 mb-2 text-[10px] font-bold tracking-widest uppercase"
              style={{ color: "hsl(28 91% 60%)" }}>
              Platform Owner
            </p>
            <div className="space-y-0.5">
              <Link href="/admin"
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all group relative ${
                  location === "/admin" ? "text-white" : "hover:text-white"
                }`}
                style={location === "/admin" ? {
                  background: "hsl(240 15% 12%)",
                  borderLeft: "2px solid hsl(28 91% 54%)",
                  color: "white",
                } : {
                  color: "hsl(215 16% 48%)",
                  paddingLeft: "14px",
                }}>
                <Crown className="h-4 w-4 flex-shrink-0"
                  style={location === "/admin" ? { color: "hsl(28 91% 54%)" } : {}} />
                <span className="flex-1">Mission Control</span>
              </Link>
            </div>
          </div>
        )}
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
                    className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all group relative ${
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
      <div className="px-3 py-2.5 space-y-1.5 flex-shrink-0" style={{ borderTop: "1px solid hsl(240 15% 10%)" }}>
        <div className="px-2.5 py-1.5 rounded-lg" style={{ background: "hsl(240 15% 10%)" }}>
          <p className="text-xs truncate leading-tight flex items-center gap-1" style={{ color: "hsl(215 16% 55%)" }}>
            <span className="truncate">{user.user?.email}</span>
            {user.user?.emailVerifiedAt ? (
              <BadgeCheck
                className="h-3 w-3 flex-shrink-0"
                style={{ color: "hsl(142 71% 55%)" }}
                aria-label="Email verified"
              >
                <title>Email verified</title>
              </BadgeCheck>
            ) : null}
          </p>
          <p className="text-[10px] mt-0.5 truncate leading-tight" style={{ color: "hsl(215 16% 35%)" }}>{user.workspace?.name}</p>
        </div>
        <button
          onClick={handleLogout}
          disabled={logout.isPending}
          className="flex items-center gap-2 w-full px-2.5 py-1.5 rounded-lg text-sm transition-all hover:bg-white/5"
          style={{ color: "hsl(215 16% 48%)" }}>
          <LogOut className="h-4 w-4" />
          {logout.isPending ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 h-14 flex items-center justify-between px-4 backdrop-blur-xl"
        style={{ background: "hsl(240 25% 4% / 0.92)", borderBottom: "1px solid hsl(240 15% 10%)" }}>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="h-9 w-9 rounded-lg flex items-center justify-center hover:bg-white/5 text-muted-foreground"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/" className="flex items-center">
          <img
            src="/logos/agentguard-lockup-white.svg"
            alt="AgentGuard"
            className="h-7 w-auto block"
          />
        </Link>
        <div className="h-9 w-9 flex items-center justify-center" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-glow"
            style={{ boxShadow: "0 0 6px hsl(142 71% 45% / 0.8)" }} />
        </div>
      </header>

      {/* Mobile drawer backdrop */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar — static on lg, drawer on mobile */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col h-screen transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:z-auto lg:w-56 lg:h-screen lg:translate-x-0 lg:flex-shrink-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{ background: "hsl(240 25% 4%)", borderRight: "1px solid hsl(240 15% 10%)" }}
      >
        {sidebarContent}
      </aside>

      {/* Main content */}
      <main className="flex-1 min-h-screen overflow-x-hidden bg-background pt-14 lg:pt-0">
        <div className="p-4 sm:p-6 lg:p-8 max-w-5xl">
          {children}
        </div>
      </main>
    </div>
  );
}
