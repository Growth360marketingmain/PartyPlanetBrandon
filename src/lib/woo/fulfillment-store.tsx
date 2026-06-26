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

// Tampa Bay area ZIPs that qualify for same-day delivery on staging.
// Conservative list — easy to extend later.
const DELIVERY_ZIPS = new Set<string>([
  "33602", "33603", "33604", "33605", "33606", "33607", "33609", "33610",
  "33611", "33612", "33613", "33614", "33615", "33616", "33617", "33618",
  "33619", "33620", "33621", "33624", "33625", "33626", "33629", "33634",
  "33635", "33637", "33647",
  // St. Pete / Clearwater
  "33701", "33702", "33703", "33704", "33705", "33706", "33707", "33708",
  "33709", "33710", "33711", "33712", "33713", "33714", "33715", "33716",
  "33755", "33756", "33759", "33760", "33761", "33762", "33763", "33764",
  "33765", "33767", "33770", "33771", "33772", "33773", "33774", "33776",
  "33777", "33778", "33781", "33782", "33785",
]);

export const isDeliveryZip = (zip: string): boolean =>
  DELIVERY_ZIPS.has(zip.trim().slice(0, 5));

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