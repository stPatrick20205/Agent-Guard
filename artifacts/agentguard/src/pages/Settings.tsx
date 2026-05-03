import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, Save, Loader2, Mail, CheckCircle2, AlertCircle } from "lucide-react";
import {
  useGetSettings,
  useUpdateSettings,
  useChangeEmail,
  type WorkspaceSettingsUpdate,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

function ChangeEmailSection({ currentEmail, onChanged }: { currentEmail: string; onChanged: () => void }) {
  const [newEmail, setNewEmail] = useState("");
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const change = useChangeEmail();

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  // If the email actually changes (e.g. they clicked the link in another tab), clear the pending banner
  useEffect(() => {
    if (pendingEmail && currentEmail.toLowerCase() === pendingEmail.toLowerCase()) {
      setPendingEmail(null);
      setNewEmail("");
      onChanged();
    }
  }, [currentEmail, pendingEmail, onChanged]);

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim());
  const isSame = newEmail.trim().toLowerCase() === currentEmail.toLowerCase();
  const canSubmit = isValid && !isSame && !change.isPending && cooldown === 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setErrorMsg(null);
    change.mutate(
      { data: { newEmail: newEmail.trim().toLowerCase() } },
      {
        onSuccess: (data) => {
          setPendingEmail(data.pendingEmail);
          setCooldown(data.cooldownSecondsRemaining || 60);
          toast.success("Verification email sent. Check the new inbox.");
        },
        onError: (err: unknown) => {
          const apiErr = err as { data?: { error?: string }; status?: number };
          const msg = apiErr?.data?.error ?? "Couldn't send the verification email.";
          setErrorMsg(msg);
          if (apiErr?.status === 429) setCooldown(60);
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="currentEmail">Current account email</Label>
        <Input id="currentEmail" value={currentEmail} disabled className="opacity-60" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="newEmail">New email</Label>
        <div className="flex gap-2">
          <Input
            id="newEmail"
            type="email"
            placeholder="you@new-address.com"
            value={newEmail}
            onChange={(e) => {
              setNewEmail(e.target.value);
              setErrorMsg(null);
            }}
            autoComplete="email"
          />
          <Button type="submit" disabled={!canSubmit} variant="outline">
            {change.isPending ? (
              <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Sending</>
            ) : cooldown > 0 ? (
              <>Resend in {cooldown}s</>
            ) : (
              <><Mail className="h-4 w-4 mr-2" /> Send link</>
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          We'll email a verification link to the new address. Your email only changes after you click it.
        </p>
      </div>

      {pendingEmail && (
        <div
          className="flex items-start gap-2 p-3 rounded-lg text-xs"
          style={{ background: "hsl(142 71% 45% / 0.08)", border: "1px solid hsl(142 71% 45% / 0.25)", color: "hsl(142 71% 65%)" }}
        >
          <CheckCircle2 className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>
            Verification link sent to <strong>{pendingEmail}</strong>. Click it to finish the change — your current email stays active until then.
          </span>
        </div>
      )}

      {errorMsg && (
        <div
          className="flex items-start gap-2 p-3 rounded-lg text-xs"
          style={{ background: "hsl(0 84% 60% / 0.08)", border: "1px solid hsl(0 84% 60% / 0.25)", color: "hsl(0 84% 70%)" }}
        >
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}
    </form>
  );
}

export default function Settings() {
  const { data: settings, isLoading, refetch } = useGetSettings();
  const update = useUpdateSettings();

  const [workspaceName, setWorkspaceName] = useState("");
  const [appName, setAppName] = useState("");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [failOpen, setFailOpen] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (settings) {
      setWorkspaceName(settings.workspaceName ?? "");
      setAppName(settings.appName ?? "");
      setEmailAlerts(settings.emailAlertsEnabled);
      setFailOpen(settings.failOpenOnError);
      setDirty(false);
    }
  }, [settings]);

  const handleSave = () => {
    const data: WorkspaceSettingsUpdate = {
      workspaceName: workspaceName || undefined,
      appName: appName || undefined,
      emailAlertsEnabled: emailAlerts,
      failOpenOnError: failOpen,
    };
    update.mutate(
      { data },
      {
        onSuccess: () => {
          toast.success("Settings saved.");
          refetch();
          setDirty(false);
        },
        onError: () => {
          toast.error("Failed to save settings.");
        },
      }
    );
  };

  const markDirty = () => setDirty(true);

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your workspace configuration
          </p>
        </div>
        {dirty && (
          <Button onClick={handleSave} disabled={update.isPending}>
            {update.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save
          </Button>
        )}
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-6 space-y-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <SettingsIcon className="h-4 w-4 text-primary" />
                Workspace
              </CardTitle>
              <CardDescription>General information about your workspace</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <ChangeEmailSection currentEmail={settings?.email ?? ""} onChanged={refetch} />

              <div className="space-y-1.5">
                <Label htmlFor="workspaceName">Workspace name</Label>
                <Input
                  id="workspaceName"
                  placeholder="my-workspace"
                  value={workspaceName}
                  onChange={(e) => {
                    setWorkspaceName(e.target.value);
                    markDirty();
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="appName">App name</Label>
                <Input
                  id="appName"
                  placeholder="my-ai-app"
                  value={appName}
                  onChange={(e) => {
                    setAppName(e.target.value);
                    markDirty();
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  This name appears in your firewall logs and certificate.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Behavior</CardTitle>
              <CardDescription>Configure how AgentGuard handles edge cases</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <Label className="text-sm font-medium">Email alerts</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Receive an email notification when a critical action is blocked.
                  </p>
                </div>
                <Switch
                  checked={emailAlerts}
                  onCheckedChange={(v) => {
                    setEmailAlerts(v);
                    markDirty();
                  }}
                />
              </div>

              <Separator />

              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <Label className="text-sm font-medium">Fail open on error</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    If AgentGuard is unreachable, allow actions through instead of blocking. Not recommended for production.
                  </p>
                </div>
                <Switch
                  checked={failOpen}
                  onCheckedChange={(v) => {
                    setFailOpen(v);
                    markDirty();
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {dirty && (
            <div className="flex justify-end">
              <Button onClick={handleSave} disabled={update.isPending}>
                {update.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Changes
              </Button>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
