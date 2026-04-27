import { useEffect, useState } from "react";
import { Sparkles, Truck, X } from "lucide-react";

const messages = [
  { icon: Truck, text: "Free shipping on orders over $50" },
  { icon: Sparkles, text: "New arrivals — handpicked party essentials" },
  { icon: Truck, text: "Same-day pickup available at all 12 locations" },
];

const STORAGE_KEY = "pp.announcement.dismissed.v1";

const AnnouncementBar = () => {
  const [index, setIndex] = useState(0);
  const [hidden, setHidden] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  });

  useEffect(() => {
    if (hidden) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % messages.length), 4500);
    return () => clearInterval(t);
  }, [hidden]);

  if (hidden) return null;
  const M = messages[index];
  const Icon = M.icon;

  return (
    <div className="w-full bg-foreground text-background text-[12px]">
      <div className="mx-auto flex h-9 max-w-[1450px] items-center justify-between gap-3 px-3 sm:px-4 md:px-6">
        <div className="flex flex-1 items-center justify-center gap-2 overflow-hidden">
          <Icon className="h-3.5 w-3.5 shrink-0 text-sage-soft" />
          <span key={index} className="truncate animate-in fade-in slide-in-from-bottom-1 duration-500">
            {M.text}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setHidden(true);
            try { window.localStorage.setItem(STORAGE_KEY, "1"); } catch { /* ignore */ }
          }}
          aria-label="Dismiss announcement"
          className="shrink-0 rounded p-1 text-background/70 hover:text-background"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default AnnouncementBar;
