import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type FulfillmentMethod = "delivery" | "pickup" | "shipping";

const STORAGE_KEY = "pp-fulfillment-v1";

// We deliver within ~50 miles of the Brandon store (33511). Final distance is
// validated server-side by the delivery-quote edge function; this prefix check
// is just a fast client-side gate so we don't reject valid Tampa Bay ZIPs.
// Covered prefixes: Tampa/Brandon (335), Lakeland/Plant City (338), Pinellas
// (337), Pasco/Hernando (346), Manatee/Sarasota north (342).
const DELIVERY_ZIP_PREFIXES = ["335", "337", "338", "342", "346"];

export const isDeliveryZip = (zip: string): boolean => {
  const z = zip.trim().slice(0, 5);
  if (z.length !== 5) return false;
  return DELIVERY_ZIP_PREFIXES.some((p) => z.startsWith(p));
};

interface FulfillmentState {
  method: FulfillmentMethod;
  zip: string;
  deliveryEligible: boolean;
  setMethod: (m: FulfillmentMethod) => void;
  setZip: (z: string) => void;
}

const Ctx = createContext<FulfillmentState | null>(null);

export const FulfillmentProvider = ({ children }: { children: ReactNode }) => {
  const [method, setMethodState] = useState<FulfillmentMethod>(() => {
    if (typeof window === "undefined") return "pickup";
    try {
      const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
      if (raw.method === "delivery") return "delivery";
      if (raw.method === "shipping") return "shipping";
      return "pickup";
    } catch {
      return "pickup";
    }
  });
  const [zip, setZipState] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    try {
      const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
      return typeof raw.zip === "string" ? raw.zip : "";
    } catch {
      return "";
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ method, zip }));
    } catch {
      /* ignore */
    }
  }, [method, zip]);

  const setMethod = useCallback((m: FulfillmentMethod) => setMethodState(m), []);
  const setZip = useCallback((z: string) => setZipState(z.replace(/\D/g, "").slice(0, 5)), []);

  const value = useMemo<FulfillmentState>(
    () => ({
      method,
      zip,
      deliveryEligible: zip.length === 5 ? isDeliveryZip(zip) : false,
      setMethod,
      setZip,
    }),
    [method, zip, setMethod, setZip],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useFulfillment = (): FulfillmentState => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useFulfillment must be used within <FulfillmentProvider>");
  return ctx;
};