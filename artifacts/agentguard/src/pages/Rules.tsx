import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield, Save, Loader2, CheckCircle2 } from "lucide-react";
import { useGetRules, useUpdateRules, type Rules } from "@workspace/api-client-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

type RuleKey = keyof Omit<Rules, "id" | "updatedAt">;

const ruleConfig: { key: RuleKey; label: string; description: string; severity: "critical" | "high" | "medium" }[] = [
  {
    key: "detectPromptInjection",
    label: "Detect Prompt Injection",
    description: "Block inputs that attempt to override your agent's instructions or hijack its behavior.",
    severity: "critical",
  },
  {
    key: "blockSensitiveExfiltration",
    label: "Block Sensitive Data Exfiltration",
    description: "Prevent your agent from transmitting PII, credentials, or other sensitive data to external services.",
    severity: "critical",
  },
  {
    key: "blockBulkActions",
    label: "Block Bulk Actions",
    description: "Stop runaway agents from sending mass emails or performing high-volume operations.",
    severity: "high",
  },
  {
    key: "blockCrossUserAccess",
    label: "Block Cross-User Access",
    description: "Ensure agents operating on behalf of User A cannot access data belonging to User B.",
    severity: "high",
  },
  {
    key: "blockUnknownDomains",
    label: "Block Unknown Domains",
    description: "Restrict outbound actions to known, trusted domains. Unfamiliar endpoints are blocked.",
    severity: "medium",
  },
  {
    key: "requireReviewHighRisk",
    label: "Flag High-Risk for Review",
    description: "High-risk actions are placed in a review queue rather than executed immediately.",
    severity: "medium",
  },
  {
    key: "rateLimitActions",
    label: "Rate Limit Actions",
    description: "Apply per-agent rate limits to prevent abuse and unexpected cost spikes.",
    severity: "medium",
  },
];

const severityColors = {
  critical: "text-red-400",
  high: "text-orange-400",
  medium: "text-yellow-400",
};

export default function Rules() {
  const { data: rules, isLoading } = useGetRules();
  const updateRules = useUpdateRules();

  const [local, setLocal] = useState<Partial<Rules>>({});
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (rules) {
      setLocal(rules);
      setDirty(false);
    }
  }, [rules]);

  const toggle = (key: RuleKey, value: boolean) => {
    setLocal((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const save = () => {
    const update: Partial<Omit<Rules, "id" | "updatedAt">> = {};
    for (const key of ruleConfig.map((r) => r.key)) {
      if (key in local) update[key] = local[key] as boolean;
    }
    updateRules.mutate(
      { data: update },
      {
        onSuccess: () => {
          toast.success("Security rules saved.");
          setDirty(false);
        },
        onError: () => {
          toast.error("Failed to save rules.");
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Security Rules</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Configure what your firewall allows, flags, or blocks
          </p>
        </div>
        <Button onClick={save} disabled={!dirty || updateRules.isPending}>
          {updateRules.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Save Changes
        </Button>
      </div>

      <div className="space-y-3">
        {isLoading
          ? Array.from({ length: 7 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-80" />
                  </div>
                  <Skeleton className="h-5 w-10 rounded-full" />
                </CardContent>
              </Card>
            ))
          : ruleConfig.map((rule, i) => (
              <motion.div
                key={rule.key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className={`transition-all ${local[rule.key] ? "border-primary/20" : ""}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        local[rule.key] ? "bg-primary/10" : "bg-muted"
                      }`}>
                        <Shield className={`h-4 w-4 ${local[rule.key] ? "text-primary" : "text-muted-foreground"}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-semibold text-sm">{rule.label}</span>
                          <span className={`text-xs font-medium ${severityColors[rule.severity]}`}>
                            {rule.severity}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {rule.description}
                        </p>
                      </div>
                      <Switch
                        checked={!!(local[rule.key])}
                        onCheckedChange={(v) => toggle(rule.key, v)}
                        className="flex-shrink-0"
                      />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
      </div>

      {!isLoading && !dirty && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CheckCircle2 className="h-4 w-4 text-green-400" />
          Rules are up to date
        </div>
      )}
    </div>
  );
}
