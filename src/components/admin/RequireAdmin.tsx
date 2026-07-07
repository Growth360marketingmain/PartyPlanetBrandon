import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

type Status = "checking" | "allowed" | "denied" | "anon";

/**
 * RequireAdmin
 * Route guard that blocks rendering of admin pages until the visitor is
 * authenticated AND has the `admin` role in user_roles. Anonymous visitors
 * are redirected to /auth.
 */
export default function RequireAdmin({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>("checking");
  const location = useLocation();

  useEffect(() => {
    let active = true;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!active) return;
      if (!session?.user) {
        setStatus("anon");
        return;
      }
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (!active) return;
      setStatus(roleRow ? "allowed" : "denied");
    })();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      // Re-run on auth change.
      setStatus("checking");
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
    // Run once per mount. Auth changes re-trigger via onAuthStateChange
    // above; re-running on every pathname change hits the DB needlessly.
  }, []);

  if (status === "checking") {
    return (
      <main className="min-h-dvh flex items-center justify-center text-sm text-muted-foreground">
        Checking access…
      </main>
    );
  }
  if (status === "anon") {
    // No public login page exists; send anonymous visitors home rather than
    // to a non-existent /auth route (which used to land on the 404 page).
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }
  if (status === "denied") {
    return (
      <main className="min-h-dvh flex items-center justify-center px-6">
        <div className="max-w-md text-center space-y-3">
          <h1 className="text-xl font-semibold">Admin access required</h1>
          <p className="text-sm text-muted-foreground">
            Your account is signed in but does not have admin permissions.
          </p>
        </div>
      </main>
    );
  }
  return <>{children}</>;
}