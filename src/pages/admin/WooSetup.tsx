import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { CheckCircle2, XCircle, Loader2, Copy, Stethoscope } from "lucide-react";
import { toast } from "sonner";

type TestResult =
  | { ok: true; sampleCount: number; totalProducts: number | null; storeUrl: string }
  | { ok: false; error: string; status?: number };

export default function WooSetup() {
  const [storeUrl, setStoreUrl] = useState("");
  const [consumerKey, setConsumerKey] = useState("");
  const [consumerSecret, setConsumerSecret] = useState("");
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const [diagRunning, setDiagRunning] = useState(false);
  const [diag, setDiag] = useState<any | null>(null);

  const runDiagnostics = async () => {
    setDiagRunning(true);
    setDiag(null);
    try {
      const { data, error } = await supabase.functions.invoke("woo-diag", { body: {} });
      if (error) throw error;
      setDiag(data);
      toast.success("Diagnostics complete");
    } catch (e: any) {
      setDiag({ error: e?.message ?? String(e) });
      toast.error("Diagnostics failed");
    } finally {
      setDiagRunning(false);
    }
  };

  const test = async () => {
    setTesting(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("woo-test-connection", {
        body: { storeUrl, consumerKey, consumerSecret },
      });
      if (error) throw error;
      setResult(data as TestResult);
    } catch (e: any) {
      setResult({ ok: false, error: e?.message ?? String(e) });
    } finally {
      setTesting(false);
    }
  };

  const copy = (label: string, value: string) => {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  };

  const valid = storeUrl.trim() && consumerKey.trim() && consumerSecret.trim();

  return (
    <div className="mx-auto max-w-3xl p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold">WooCommerce Live Site Setup</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Paste your live WooCommerce REST API credentials below. We'll test the connection before you switch the site over.
        </p>
      </header>

      <Card className="p-6 space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-semibold flex items-center gap-2">
              <Stethoscope className="h-4 w-4" /> Live diagnostics
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Probes WooCommerce REST both directly and via the Lovable connector gateway using the saved secrets.
            </p>
          </div>
          <Button onClick={runDiagnostics} disabled={diagRunning}>
            {diagRunning ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Running…</> : "Run diagnostics"}
          </Button>
        </div>
        {diag && (
          <pre className="text-xs bg-muted/40 border rounded-md p-3 max-h-80 overflow-auto whitespace-pre-wrap break-all font-mono">
            {JSON.stringify(diag, null, 2)}
          </pre>
        )}
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-semibold">Step 1 — Test credentials</h2>
        <div className="space-y-2">
          <Label htmlFor="url">Store URL</Label>
          <Input
            id="url"
            placeholder="https://yourstore.com"
            value={storeUrl}
            onChange={(e) => setStoreUrl(e.target.value)}
            maxLength={200}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ck">Consumer Key</Label>
          <Input
            id="ck"
            placeholder="ck_..."
            value={consumerKey}
            onChange={(e) => setConsumerKey(e.target.value)}
            maxLength={200}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cs">Consumer Secret</Label>
          <Input
            id="cs"
            type="password"
            placeholder="cs_..."
            value={consumerSecret}
            onChange={(e) => setConsumerSecret(e.target.value)}
            maxLength={200}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <Button onClick={test} disabled={!valid || testing} className="w-full">
          {testing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Testing…</> : "Test connection"}
        </Button>

        {result && result.ok && (
          <div className="rounded-md border border-green-500/50 bg-green-500/5 p-4 text-sm">
            <div className="flex items-center gap-2 font-semibold text-green-700">
              <CheckCircle2 className="h-4 w-4" /> Connection successful
            </div>
            <div className="mt-2 text-muted-foreground">
              Found <strong>{result.totalProducts ?? "?"}</strong> products at <code className="text-xs">{result.storeUrl}</code>.
            </div>
          </div>
        )}
        {result && result.ok === false && (
          <div className="rounded-md border border-destructive/50 bg-destructive/5 p-4 text-sm">
            <div className="flex items-center gap-2 font-semibold text-destructive">
              <XCircle className="h-4 w-4" /> Connection failed
            </div>
            <pre className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground">{result.error}</pre>
          </div>
        )}
      </Card>

      {result?.ok && (
        <Card className="p-6 space-y-4">
          <h2 className="font-semibold">Step 2 — Save to backend secrets</h2>
          <p className="text-sm text-muted-foreground">
            For security, secrets aren't written from the browser. Copy each value and paste it into the matching backend secret. Open the Backend panel → Secrets, then update these three:
          </p>
          <SecretRow name="WOO_STORE_URL" value={result.storeUrl} onCopy={copy} />
          <SecretRow name="WOO_CONSUMER_KEY" value={consumerKey} onCopy={copy} />
          <SecretRow name="WOO_CONSUMER_SECRET" value={consumerSecret} onCopy={copy} masked />
          <p className="text-xs text-muted-foreground">
            Also reconnect the WooCommerce connector with the same credentials so gateway-based functions pick up the change.
          </p>
        </Card>
      )}

      {result?.ok && (
        <Card className="p-6 space-y-3">
          <h2 className="font-semibold">Step 3 — Resync products</h2>
          <p className="text-sm text-muted-foreground">
            After saving the secrets, run a full product sync to replace staging data with live inventory, prices, and images.
          </p>
          <Button asChild variant="outline">
            <a href="/admin/debug">Open sync controls →</a>
          </Button>
        </Card>
      )}
    </div>
  );
}

function SecretRow({ name, value, masked, onCopy }: { name: string; value: string; masked?: boolean; onCopy: (l: string, v: string) => void }) {
  return (
    <div className="flex items-center gap-2 rounded-md border bg-muted/30 p-2">
      <code className="text-xs font-semibold shrink-0">{name}</code>
      <code className="text-xs text-muted-foreground truncate flex-1">
        {masked ? "•".repeat(Math.min(value.length, 24)) : value}
      </code>
      <Button size="sm" variant="ghost" onClick={() => onCopy(name, value)}>
        <Copy className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}