import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, CheckCircle2, Terminal, Code2, Package, Zap, Shield, Book, ExternalLink, Bell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="relative group">
      <pre className="text-xs font-mono bg-muted border border-border rounded-lg p-4 overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={copy}
      >
        {copied ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-green-400" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </Button>
    </div>
  );
}

const SDK_VERSION = "0.1.0";

const PACKAGE_LINKS = {
  python: {
    registry: {
      label: "PyPI",
      href: "https://pypi.org/project/agentguard-py/",
    },
    github: {
      label: "GitHub",
      href: "https://github.com/stPatrick20205/Agent-Guard/tree/main/sdks/python",
    },
  },
  js: {
    registry: {
      label: "npm",
      href: "https://www.npmjs.com/package/@agentguard/node",
    },
    github: {
      label: "GitHub",
      href: "https://github.com/stPatrick20205/Agent-Guard/tree/main/sdks/node",
    },
  },
} as const;

function PackageLinks({ variant }: { variant: "python" | "js" }) {
  const links = PACKAGE_LINKS[variant];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={links.registry.href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium hover:bg-muted transition-colors"
      >
        <Package className="h-3 w-3 text-muted-foreground" />
        <span>{links.registry.label}</span>
        <span className="text-muted-foreground">v{SDK_VERSION}</span>
        <ExternalLink className="h-3 w-3 text-muted-foreground" />
      </a>
      <a
        href={links.github.href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium hover:bg-muted transition-colors"
      >
        <Code2 className="h-3 w-3 text-muted-foreground" />
        <span>{links.github.label}</span>
        <ExternalLink className="h-3 w-3 text-muted-foreground" />
      </a>
    </div>
  );
}

const PYTHON_STEPS = [
  {
    step: 1,
    icon: Package,
    title: "Install the SDK",
    code: "pip install aguard",
  },
  {
    step: 2,
    icon: Terminal,
    title: "Initialize with your API key",
    code: `from agentguard import AgentGuard

guard = AgentGuard(api_key="ag_live_YOUR_KEY_HERE")`,
  },
  {
    step: 3,
    icon: Shield,
    title: "Check actions before executing",
    code: `decision = guard.check(
    action="send_email",
    payload={"to": "user@example.com", "body": "Hello!"}
)

if decision.action == "block":
    return "Action blocked by security policy."

# Continue with the action...`,
  },
];

const JS_STEPS = [
  {
    step: 1,
    icon: Package,
    title: "Install the SDK",
    code: "npm install @agentguardorg/node",
  },
  {
    step: 2,
    icon: Terminal,
    title: "Initialize with your API key",
    code: `import { AgentGuard } from "@agentguardorg/node";

const guard = new AgentGuard({ apiKey: "ag_live_YOUR_KEY_HERE" });`,
  },
  {
    step: 3,
    icon: Shield,
    title: "Check actions before executing",
    code: `const decision = await guard.check({
  action: "send_email",
  payload: { to: "user@example.com", body: "Hello!" },
});

if (decision.action === "block") {
  return "Action blocked by security policy.";
}

// Continue with the action...`,
  },
];

const PYTHON_EXAMPLES = {
  basic: `from agentguard import AgentGuard

guard = AgentGuard(api_key="ag_live_YOUR_KEY")

def send_email(to: str, body: str):
    decision = guard.check(
        action="send_email",
        payload={"to": to, "body": body}
    )

    if decision.action == "block":
        raise Exception(f"Blocked: {decision.reason}")

    # Your email sending logic here...
    print(f"Email sent to {to}")`,

  context: `from agentguard import AgentGuard

guard = AgentGuard(api_key="ag_live_YOUR_KEY")

def agent_action(user_id: str, agent_id: str, action: str, payload: dict):
    """Check with full user and agent context for cross-user detection."""
    decision = guard.check(
        action=action,
        payload=payload,
        app_user_id=user_id,   # Enables cross-user access detection
        agent_id=agent_id,     # Identifies which agent is acting
        app_name="my-ai-app"   # Appears in dashboard logs
    )

    if decision.risk_level == "critical":
        alert_security_team(agent_id, action, decision.reason)

    if decision.action == "block":
        return {"error": "Action blocked", "reason": decision.reason}

    # Execute the action...`,

  async_: `import asyncio
from agentguard import AsyncAgentGuard

guard = AsyncAgentGuard(api_key="ag_live_YOUR_KEY")

async def process_batch(items: list):
    """Async SDK for high-throughput applications."""
    results = await asyncio.gather(*[
        guard.check(
            action="process_item",
            payload={"item": item}
        )
        for item in items
    ])

    blocked = [r for r in results if r.action == "block"]
    if blocked:
        print(f"Blocked {len(blocked)} items")

    return results`,
};

const JS_EXAMPLES = {
  basic: `import { AgentGuard } from "@agentguardorg/node";

const guard = new AgentGuard({ apiKey: "ag_live_YOUR_KEY" });

export async function sendEmail(to: string, body: string) {
  const decision = await guard.check({
    action: "send_email",
    payload: { to, body },
  });

  if (decision.action === "block") {
    throw new Error(\`Blocked: \${decision.reason}\`);
  }

  // Your email sending logic here...
  console.log(\`Email sent to \${to}\`);
}`,

  context: `import { AgentGuard } from "@agentguardorg/node";

const guard = new AgentGuard({ apiKey: "ag_live_YOUR_KEY" });

export async function agentAction(opts: {
  userId: string;
  agentId: string;
  action: string;
  payload: Record<string, unknown>;
}) {
  const decision = await guard.check({
    action: opts.action,
    payload: opts.payload,
    appUserId: opts.userId,   // Enables cross-user access detection
    agentId: opts.agentId,    // Identifies which agent is acting
    appName: "my-ai-app",     // Appears in dashboard logs
  });

  if (decision.riskLevel === "critical") {
    await alertSecurityTeam(opts.agentId, opts.action, decision.reason);
  }

  if (decision.action === "block") {
    return { error: "Action blocked", reason: decision.reason };
  }

  // Execute the action...
}`,

  express: `import express from "express";
import { AgentGuard } from "@agentguardorg/node";

const guard = new AgentGuard({ apiKey: process.env.AGENTGUARD_KEY! });
const app = express();
app.use(express.json());

// Wrap any route that an LLM agent can trigger
app.post("/agent/run", async (req, res) => {
  const decision = await guard.check({
    action: req.body.action,
    payload: req.body.payload,
    agentId: req.body.agentId,
    appUserId: req.user?.id,
  });

  if (decision.action === "block") {
    return res.status(403).json({ error: decision.reason });
  }

  const result = await runAgentAction(req.body);
  res.json(result);
});`,
};

function QuickStart({ steps }: { steps: typeof PYTHON_STEPS }) {
  return (
    <div className="space-y-4">
      {steps.map((s, i) => (
        <motion.div
          key={s.step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-3 text-base">
                <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-primary">{s.step}</span>
                </div>
                <s.icon className="h-4 w-4 text-muted-foreground" />
                {s.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CodeBlock code={s.code} />
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

export default function Sdk() {
  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">SDK</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Integrate AgentGuard into your AI app in under 2 minutes — Python or JavaScript / Node.js.
        </p>
      </div>

      <Tabs defaultValue="python">
        <TabsList className="mb-6">
          <TabsTrigger value="python" className="gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />
            Python
          </TabsTrigger>
          <TabsTrigger value="js" className="gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
            JavaScript / Node.js
          </TabsTrigger>
        </TabsList>

        {/* ── PYTHON ── */}
        <TabsContent value="python" className="space-y-8">
          <div className="flex flex-wrap gap-3">
            <Badge variant="secondary" className="gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-green-400" />
              Python 3.8+
            </Badge>
            <Badge variant="secondary">Async support</Badge>
            <Badge variant="secondary">Type hints</Badge>
            <Badge variant="secondary">Zero dependencies</Badge>
          </div>

          <PackageLinks variant="python" />

          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Quick Start</h2>
            <QuickStart steps={PYTHON_STEPS} />
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Integration Patterns</h2>
            <Card>
              <CardContent className="pt-4">
                <Tabs defaultValue="basic">
                  <TabsList className="mb-4">
                    <TabsTrigger value="basic">Basic</TabsTrigger>
                    <TabsTrigger value="context">With Context</TabsTrigger>
                    <TabsTrigger value="async">Async</TabsTrigger>
                  </TabsList>
                  <TabsContent value="basic"><CodeBlock code={PYTHON_EXAMPLES.basic} /></TabsContent>
                  <TabsContent value="context"><CodeBlock code={PYTHON_EXAMPLES.context} /></TabsContent>
                  <TabsContent value="async"><CodeBlock code={PYTHON_EXAMPLES.async_} /></TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── JAVASCRIPT / NODE ── */}
        <TabsContent value="js" className="space-y-8">
          <div className="flex flex-wrap gap-3">
            <Badge variant="secondary" className="gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-green-400" />
              Node.js 18+
            </Badge>
            <Badge variant="secondary">TypeScript ready</Badge>
            <Badge variant="secondary">ESM &amp; CJS</Badge>
            <Badge variant="secondary">Promise-based</Badge>
          </div>

          <PackageLinks variant="js" />

          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Quick Start</h2>
            <QuickStart steps={JS_STEPS} />
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Integration Patterns</h2>
            <Card>
              <CardContent className="pt-4">
                <Tabs defaultValue="basic">
                  <TabsList className="mb-4">
                    <TabsTrigger value="basic">Basic</TabsTrigger>
                    <TabsTrigger value="context">With Context</TabsTrigger>
                    <TabsTrigger value="express">Express</TabsTrigger>
                  </TabsList>
                  <TabsContent value="basic"><CodeBlock code={JS_EXAMPLES.basic} /></TabsContent>
                  <TabsContent value="context"><CodeBlock code={JS_EXAMPLES.context} /></TabsContent>
                  <TabsContent value="express"><CodeBlock code={JS_EXAMPLES.express} /></TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="h-4 w-4 text-muted-foreground" />
            Welcome banner & dashboard link
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            The first time your process constructs an <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">AgentGuard</code> client,
            the SDK prints a single one-time line so you immediately know it's wired up and where to watch live activity:
          </p>
          <CodeBlock code={`AgentGuard active for "my-app" — view live activity at ${typeof window !== "undefined" ? window.location.origin : "https://agent-guard-gatiscinovskis.replit.app"}/dashboard?app=my-app`} />
          <p>
            Node prints to <strong>stderr</strong>; Python logs at <strong>INFO</strong> on the <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">agentguard</code> logger.
            Subsequent instantiations stay silent. Suppress it in production with <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">quiet: true</code> /
            <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded ml-1">quiet=True</code> or the <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">AGENTGUARD_QUIET=1</code> env var.
          </p>
          <p>
            The same URL is exposed as a read-only property so you can render your own in-app pointer:
          </p>
          <CodeBlock code={`// Node
const guard = new AgentGuard({ apiKey: "...", appName: "my-app" });
console.log(guard.dashboardUrl);

# Python (sync)
guard = AgentGuard(api_key="...", app_name="my-app")
print(guard.dashboard_url)

# Python (async — same options, shared once-per-process banner)
guard = AsyncAgentGuard(api_key="...", app_name="my-app")
print(guard.dashboard_url)`} />
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <Zap className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm mb-1">What gets checked</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Every call to <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">guard.check()</code> runs through
                your active firewall rules: prompt injection patterns, bulk action thresholds, cross-user access,
                sensitive data patterns, domain restrictions, and rate limits — all in under 10ms.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" asChild>
          <a
            href="https://github.com/stPatrick20205/Agent-Guard/tree/main/sdks/python"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Code2 className="h-4 w-4 mr-2" />
            Python on GitHub
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a
            href="https://github.com/stPatrick20205/Agent-Guard/tree/main/sdks/node"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Code2 className="h-4 w-4 mr-2" />
            Node on GitHub
          </a>
        </Button>
        <Button variant="ghost" asChild>
          <a
            href="https://agentguard.dev/docs"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Book className="h-4 w-4 mr-2" />
            Full Documentation
          </a>
        </Button>
      </div>
    </div>
  );
}
