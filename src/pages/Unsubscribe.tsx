import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle2, MailX, Loader2, XCircle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";

type State =
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "already" }
  | { kind: "invalid" }
  | { kind: "submitting" }
  | { kind: "done" }
  | { kind: "error"; message: string };

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

const Unsubscribe = () => {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    const validate = async () => {
      if (!token) {
        setState({ kind: "invalid" });
        return;
      }
      try {
        const res = await fetch(
          `${SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${encodeURIComponent(token)}`,
          { headers: { apikey: SUPABASE_ANON } },
        );
        const body = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setState({ kind: "invalid" });
          return;
        }
        if (body?.valid === false && body?.reason === "already_unsubscribed") {
          setState({ kind: "already" });
          return;
        }
        if (body?.valid) {
          setState({ kind: "ready" });
          return;
        }
        setState({ kind: "invalid" });
      } catch {
        if (!cancelled) setState({ kind: "error", message: "Could not reach server. Please try again." });
      }
    };
    validate();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const confirm = async () => {
    setState({ kind: "submitting" });
    try {
      const { data, error } = await supabase.functions.invoke("handle-email-unsubscribe", {
        body: { token },
      });
      if (error) {
        setState({ kind: "error", message: error.message });
        return;
      }
      if (data?.success || data?.reason === "already_unsubscribed") {
        setState({ kind: "done" });
      } else {
        setState({ kind: "error", message: "Something went wrong." });
      }
    } catch (e) {
      setState({ kind: "error", message: (e as Error).message });
    }
  };

  return (
    <div className="min-h-dvh bg-background">
      <Header />
      <main className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-16 text-center sm:py-24">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-card ring-1 ring-header-border">
          <MailX className="h-6 w-6 text-foreground" />
        </span>
        <h1 className="mt-5 font-serif italic text-3xl text-foreground">Email preferences</h1>

        {state.kind === "loading" && (
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Checking your link…
          </p>
        )}

        {state.kind === "invalid" && (
          <>
            <XCircle className="mt-6 h-8 w-8 text-[#ff5b8a]" />
            <p className="mt-3 text-sm text-muted-foreground">
              This unsubscribe link is invalid or expired. If you keep receiving emails you don't want, contact us at{" "}
              <a href="mailto:info@partyplanetbrandon.com" className="underline">info@partyplanetbrandon.com</a>.
            </p>
          </>
        )}

        {state.kind === "already" && (
          <>
            <CheckCircle2 className="mt-6 h-8 w-8 text-sage" />
            <p className="mt-3 text-sm text-muted-foreground">
              You've already been unsubscribed. You won't receive further marketing or update emails from us.
            </p>
          </>
        )}

        {state.kind === "ready" && (
          <>
            <p className="mt-4 text-sm text-muted-foreground">
              Click the button below to confirm you want to stop receiving emails from Party Planet.
            </p>
            <button
              onClick={confirm}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-foreground px-6 text-[13px] font-semibold uppercase tracking-[0.14em] text-background transition-transform hover:-translate-y-0.5"
            >
              Confirm unsubscribe
            </button>
          </>
        )}

        {state.kind === "submitting" && (
          <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Updating your preferences…
          </p>
        )}

        {state.kind === "done" && (
          <>
            <CheckCircle2 className="mt-6 h-8 w-8 text-sage" />
            <p className="mt-3 text-sm text-muted-foreground">
              You've been unsubscribed. Thanks — we hope to see you again soon!
            </p>
          </>
        )}

        {state.kind === "error" && (
          <>
            <XCircle className="mt-6 h-8 w-8 text-[#ff5b8a]" />
            <p className="mt-3 text-sm text-muted-foreground">{state.message}</p>
          </>
        )}

        <Link
          to="/"
          className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Back to home
        </Link>
      </main>
      <Footer />
    </div>
  );
};

export default Unsubscribe;