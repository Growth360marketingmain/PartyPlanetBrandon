import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Loader2, Copy, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

const SECRET_KEY = "WOO_WEBHOOK_SECRET";
const WEBHOOK_URL =
  "https://reqbruiygikwbtduuxpw.supabase.co/functions/v1/woo-webhook";

const schema = z.object({
  value: z
    .string()
    .trim()
    .min(16, { message: "Secret must be at least 16 characters" })
    .max(512, { message: "Secret must be under 512 characters" }),
});

export default function WebhookSecret() {
  const [value, setValue] = useState("");
  const [reveal, setReveal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [hookStatus, setHookStatus] = useState<any | null>(null);
  const [hookBusy, setHookBusy] = useState(false);

  const refreshHookStatus = async () => {
    const { data, error } = await supabase.functions.invoke("woo-webhooks-manage", {
      body: {},
      method: "GET" as any,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    setHookStatus(data);
  };

  const syncHooks = async () => {
    setHookBusy(true);
    const { data, error } = await supabase.functions.invoke("woo-webhooks-manage?op=sync", { body: {} });
    setHookBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    const created = data?.created?.length ?? 0;
    const reactivated = data?.reactivated?.length ?? 0;
    const errs = data?.errors?.length ?? 0;
    if (errs > 0) toast.error(`${errs} webhook(s) failed to sync`);
    else toast.success(`Webhooks synced (created ${created}, reactivated ${reactivated})`);
    await refreshHookStatus();
  };

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("app_secrets")
        .select("value, updated_at")
        .eq("key", SECRET_KEY)
        .maybeSingle();
      if (error) {
        toast.error(error.message);
      } else if (data) {
        setValue(data.value);
        setSavedAt(data.updated_at);
      }
      setLoading(false);
      refreshHookStatus().catch(() => {});
    })();
  }, []);

  const save = async () => {
    const parsed = schema.safeParse({ value });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("app_secrets").upsert(
      { key: SECRET_KEY, value: parsed.data.value, updated_by: user?.id ?? null, updated_at: new Date().toISOString() },
      { onConflict: "key" },
    );
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setSavedAt(new Date().toISOString());
    toast.success("Webhook secret saved");
  };

  const generate = () => {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
    setValue(hex);
    setReveal(true);
  };

  const copy = (label: string, v: string) => {
    navigator.clipboard.writeText(v);
    toast.success(`${label} copied`);
  };

  return (
    <div className="mx-auto max-w-3xl p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Webhook Secret</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Paste (or generate) the shared secret used to verify incoming WooCommerce webhooks.
          The same value must be entered in WooCommerce → Settings → Advanced → Webhooks.
        </p>
      </header>

      <Card className="p-6 space-y-4">
        <div className="space-y-2">
          <Label>Webhook Delivery URL</Label>
          <div className="flex gap-2">
            <Input readOnly value={WEBHOOK_URL} className="font-mono text-xs" />
            <Button variant="outline" size="icon" onClick={() => copy("URL", WEBHOOK_URL)}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Paste this into every WooCommerce webhook's Delivery URL.
          </p>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">WOO_WEBHOOK_SECRET</h2>
          {savedAt && (
            <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
              Last saved {new Date(savedAt).toLocaleString()}
            </span>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="secret">Secret value</Label>
          <div className="flex gap-2">
            <Input
              id="secret"
              type={reveal ? "text" : "password"}
              placeholder={loading ? "Loading…" : "Paste secret or click Generate"}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={loading}
              className="font-mono text-xs"
              maxLength={512}
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => setReveal((r) => !r)}
              disabled={loading}
              aria-label={reveal ? "Hide" : "Reveal"}
            >
              {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => copy("Secret", value)}
              disabled={!value}
              aria-label="Copy"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Stored encrypted in your database. Only admins can view or edit.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={save} disabled={saving || loading || !value.trim()}>
            {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Save secret
          </Button>
          <Button variant="outline" onClick={generate} disabled={loading}>
            Generate new random secret
          </Button>
        </div>
      </Card>

      <Card className="p-6 space-y-2 text-sm">
        <h3 className="font-semibold">How to configure in WooCommerce</h3>
        <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
          <li>Save a secret here (paste one, or click Generate then Save).</li>
          <li>Copy the secret and the Delivery URL above.</li>
          <li>
            In WooCommerce, go to <strong>Settings → Advanced → Webhooks</strong> and
            add webhooks for <em>Order created</em>, <em>Order updated</em>,{" "}
            <em>Order deleted</em>, and <em>Order restored</em>.
          </li>
          <li>Paste the Delivery URL and Secret into each webhook. API Version: <code>WP REST API Integration v3</code>.</li>
        </ol>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-semibold">Auto-registered webhooks</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Creates and keeps in sync the product, variation, image, category, and
              order webhooks in WooCommerce so the storefront updates live —
              no polling required.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={refreshHookStatus} disabled={hookBusy}>
              Refresh status
            </Button>
            <Button size="sm" onClick={syncHooks} disabled={hookBusy || !value.trim()}>
              {hookBusy && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Sync webhooks now
            </Button>
          </div>
        </div>

        {hookStatus ? (
          <div className="text-xs space-y-2">
            <div>
              Installed:{" "}
              <strong>{hookStatus.installed?.length ?? 0}</strong> · Missing:{" "}
              <strong className={hookStatus.missing?.length ? "text-destructive" : ""}>
                {hookStatus.missing?.length ?? 0}
              </strong>{" "}
              · Inactive:{" "}
              <strong className={hookStatus.inactive_ids?.length ? "text-destructive" : ""}>
                {hookStatus.inactive_ids?.length ?? 0}
              </strong>
            </div>
            {hookStatus.missing?.length > 0 && (
              <div className="text-muted-foreground">
                Missing topics: <code>{hookStatus.missing.join(", ")}</code>
              </div>
            )}
            {hookStatus.installed?.length > 0 && (
              <details className="text-muted-foreground">
                <summary className="cursor-pointer">Show installed topics</summary>
                <ul className="mt-2 space-y-0.5 font-mono">
                  {hookStatus.installed.map((w: any) => (
                    <li key={w.id}>
                      #{w.id} · {w.topic} · {w.status}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Loading webhook status…</p>
        )}
      </Card>
    </div>
  );
}