import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Dashboard from "@/pages/Dashboard";
import Logs from "@/pages/Logs";
import Rules from "@/pages/Rules";
import ApiKeys from "@/pages/ApiKeys";
import Sdk from "@/pages/Sdk";
import Certificates from "@/pages/Certificates";
import Apps from "@/pages/Apps";
import VerifyCertificate from "@/pages/VerifyCertificate";
import VerifyEmail from "@/pages/VerifyEmail";
import Settings from "@/pages/Settings";
import Admin from "@/pages/Admin";
import { AppLayout } from "@/components/layout/AppLayout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function AuthenticatedRoutes() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/apps" component={Apps} />
        <Route path="/logs" component={Logs} />
        <Route path="/rules" component={Rules} />
        <Route path="/api-keys" component={ApiKeys} />
        <Route path="/certificates" component={Certificates} />
        <Route path="/settings" component={Settings} />
        <Route path="/admin" component={Admin} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function PublicSdk() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header
        className="sticky top-0 z-40 backdrop-blur-xl"
        style={{ borderBottom: "1px solid hsl(240 15% 10%)", background: "hsl(240 20% 5% / 0.92)" }}
      >
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <a href="/" className="flex items-center">
            <img src="/logos/agentguard-lockup-white.svg" alt="AgentGuard" className="h-7 w-auto block" />
          </a>
          <nav className="flex items-center gap-5 text-sm" style={{ color: "hsl(215 16% 60%)" }}>
            <a href="/" className="hover:text-white transition-colors">Home</a>
            <a href="/login" className="hover:text-white transition-colors hidden sm:inline">Log in</a>
            <a
              href="/signup"
              className="btn-gradient px-4 py-2 rounded-xl text-sm font-semibold"
            >
              Get Started
            </a>
          </nav>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-10">
        <Sdk />
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/sdk" component={PublicSdk} />
      <Route path="/verify/:uid" component={VerifyCertificate} />
      <Route path="/verify-email/:token" component={VerifyEmail} />
      <Route path="/:rest*">
        <AuthenticatedRoutes />
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster theme="dark" richColors />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
