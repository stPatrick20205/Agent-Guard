import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, Save, Loader2 } from "lucide-react";
import {
  useGetSettings,
  useUpdateSettings,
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
              <div className="space-y-1.5">
                <Label htmlFor="email">Account email</Label>
                <Input
                  id="email"
                  value={settings?.email ?? ""}
                  disabled
                  className="opacity-60"
                />
                <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
              </div>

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
