import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, CheckCircle2, Terminal, Code2, Package, Zap, Shield, Book } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function CodeBlock({ code, language = "python" }: { code: string; language?: string }) {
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

const steps = [
  {
    step: 1,
    icon: Package,
    title: "Install the SDK",
    content: (
      <CodeBlock code="pip install agentguard-py" language="bash" />
    ),
  },
  {
    step: 2,
    icon: Terminal,
    title: "Initialize with your API key",
    content: (
      <CodeBlock
        code={`from agentguard import AgentGuard

guard = AgentGuard(api_key="ag_live_YOUR_KEY_HERE")`}
      />
    ),
  },
  {
    step: 3,
    icon: Shield,
    title: "Check actions before executing",
    content: (
      <CodeBlock
        code={`decision = guard.check(
    action="send_email",
    payload={"to": "user@example.com", "body": "Hello!"}
)

if decision.action == "block":
    return "Action blocked by security policy."

# Continue with the action...`}
      />
    ),
  },
];

const examples = {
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

export default function Sdk() {
  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Python SDK</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Integrate AgentGuard into your AI app in under 2 minutes
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Badge variant="secondary" className="gap-1.5">
          <div className="h-1.5 w-1.5 rounded-full bg-green-400" />
          Python 3.8+
        </Badge>
        <Badge variant="secondary">Async support</Badge>
        <Badge variant="secondary">Type hints</Badge>
        <Badge variant="secondary">Zero dependencies</Badge>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Quick Start</h2>
        {steps.map((s, i) => (
          <motion.div
            key={s.step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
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
              <CardContent>{s.content}</CardContent>
            </Card>
          </motion.div>
        ))}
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
              <TabsContent value="basic">
                <CodeBlock code={examples.basic} />
              </TabsContent>
              <TabsContent value="context">
                <CodeBlock code={examples.context} />
              </TabsContent>
              <TabsContent value="async">
                <CodeBlock code={examples.async_} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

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

      <div className="flex items-center gap-3">
        <Button variant="outline" asChild>
          <a href="https://github.com/agentguard" target="_blank" rel="noopener noreferrer">
            <Code2 className="h-4 w-4 mr-2" />
            View on GitHub
          </a>
        </Button>
        <Button variant="ghost" asChild>
          <a href="https://github.com/agentguard" target="_blank" rel="noopener noreferrer">
            <Book className="h-4 w-4 mr-2" />
            Full Documentation
          </a>
        </Button>
      </div>
    </div>
  );
}
