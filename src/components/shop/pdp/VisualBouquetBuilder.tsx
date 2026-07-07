import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Sparkles, Eye, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  useBouquetSlots,
  type SlotItem,
  type SlotSelection,
} from "@/lib/bouquet-slots";
import SlotPickerModal from "./SlotPickerModal";

type Props = {
  baseImageUrl: string;
  baseName: string;
  selection: SlotSelection;
  onChange: (next: SlotSelection) => void;
};

export default function VisualBouquetBuilder({
  baseImageUrl,
  baseName,
  selection,
  onChange,
}: Props) {
  const { slots, itemsBySlot, loading } = useBouquetSlots();
  const [openSlotKey, setOpenSlotKey] = useState<string | null>(null);

  // Live AI preview
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const debounceRef = useRef<number | null>(null);
  const lastKeyRef = useRef<string>("");

  // Build a stable cache key for the current selection so we only regenerate
  // when something actually changed.
  const selectionKey = useMemo(() => {
    return slots
      .map((s) => {
        const pick = selection[s.slot_key];
        return `${s.slot_key}:${pick?.id ?? ""}`;
      })
      .join("|");
  }, [slots, selection]);

  const hasAnyPick = useMemo(
    () => slots.some((s) => !!selection[s.slot_key]),
    [slots, selection],
  );

  useEffect(() => {
    if (!hasAnyPick || !baseImageUrl) {
      setPreviewUrl(null);
      return;
    }
    if (selectionKey === lastKeyRef.current) return;
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    let cancelled = false;
    debounceRef.current = window.setTimeout(async () => {
      lastKeyRef.current = selectionKey;
      if (cancelled) return;
      setPreviewLoading(true);
      setPreviewError(null);
      try {
        const picks = slots
          .map((s) => {
            const item = selection[s.slot_key];
            if (!item) return null;
            return {
              slotKey: s.slot_key,
              slotLabel: s.label,
              productName: item.name,
              imageUrl: item.image,
            };
          })
          .filter(Boolean);
        const { data, error } = await supabase.functions.invoke("bouquet-preview", {
          body: { baseImageUrl, baseName, picks },
        });
        if (cancelled) return;
        if (error) throw error;
        if (data?.imageUrl) {
          setPreviewUrl(data.imageUrl);
        } else if (data?.error) {
          throw new Error(data.error);
        }
      } catch (e: any) {
        if (cancelled) return;
        setPreviewError(e?.message ?? "Preview failed. Showing your picks below.");
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }, 1200);
    return () => {
      cancelled = true;
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [selectionKey, hasAnyPick, baseImageUrl, baseName, slots, selection]);

  const setSlot = (slotKey: string, item: SlotItem | null) => {
    onChange({ ...selection, [slotKey]: item });
  };

  const openSlotItems = openSlotKey
    ? itemsBySlot[slots.find((s) => s.slot_key === openSlotKey)?.id ?? ""] ?? []
    : [];
  const openSlot = slots.find((s) => s.slot_key === openSlotKey) ?? null;

  if (loading) {
    return (
      <div className="rounded-2xl border border-border-subtle bg-cream/40 p-6">
        <div className="h-5 w-40 animate-pulse rounded bg-foreground/10" />
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="aspect-square animate-pulse rounded-xl bg-foreground/5" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border-subtle bg-cream/40 p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-sage" strokeWidth={2} />
        <h2 className="font-display text-[18px] font-medium tracking-[-0.01em]">
          Build your bouquet
        </h2>
      </div>
      <p className="mb-4 text-[12.5px] text-foreground/60">
        Tap a slot to choose a balloon. The preview updates automatically.
      </p>

      {/* AI Preview */}
      {hasAnyPick && (
        <div className="mb-5 overflow-hidden rounded-xl border border-border-subtle bg-background">
          <div className="flex items-center gap-2 border-b border-border-subtle px-3 py-2">
            <Eye className="h-3.5 w-3.5 text-foreground/70" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/60">
              Live preview
            </span>
            {previewLoading && (
              <Loader2 className="ml-auto h-3.5 w-3.5 animate-spin text-foreground/70" />
            )}
          </div>
          <div className="relative aspect-square w-full bg-cream/40">
            <img
              src={previewUrl ?? baseImageUrl}
              alt="Bouquet preview"
              loading="lazy"
              decoding="async"
              className={
                "h-full w-full object-contain transition-opacity " +
                (previewLoading && previewUrl ? "opacity-60" : "opacity-100")
              }
            />
            {previewLoading && !previewUrl && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                <div className="flex items-center gap-2 rounded-full bg-foreground px-3 py-1.5 text-[11px] font-medium text-background">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Generating preview…
                </div>
              </div>
            )}
          </div>
          {previewError && (
            <p className="px-3 py-2 text-[11.5px] text-foreground/70">{previewError}</p>
          )}
        </div>
      )}

      {/* Slot grid (2 columns matching the reference layout) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {slots.map((slot) => {
          const pick = selection[slot.slot_key];
          const isOptional = !slot.required;
          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => setOpenSlotKey(slot.slot_key)}
              className={
                "group relative aspect-square overflow-hidden rounded-xl border bg-background text-left transition-all " +
                (pick
                  ? "border-foreground/40 shadow-sm"
                  : "border-dashed border-border-subtle hover:border-foreground/40 hover:shadow-md")
              }
            >
              {/* OPTIONAL ribbon */}
              {isOptional && !pick && (
                <div className="absolute left-0 top-0 z-10">
                  <div className="rotate-[-30deg] origin-top-left translate-y-[14px] translate-x-[-22px] bg-[hsl(var(--logo-pink))] px-8 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white shadow">
                    Optional
                  </div>
                </div>
              )}

              {pick ? (
                <>
                  <div className="flex h-full w-full items-center justify-center bg-cream/40 p-3">
                    {pick.image ? (
                      <img
                        src={pick.image}
                        alt={pick.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-foreground/40 text-[11px]">No image</span>
                    )}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/85 to-transparent p-2.5 pt-6">
                    <p className="line-clamp-1 text-[11.5px] font-medium text-background">
                      {pick.name}
                    </p>
                    <p className="mt-0.5 text-[9.5px] uppercase tracking-[0.12em] text-background/70">
                      Tap to change
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-3 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/5 text-foreground/70 group-hover:bg-foreground/10">
                    <Plus className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-foreground/80">{slot.label}</p>
                    <p className="mt-0.5 text-[10.5px] text-foreground/50">
                      {slot.required ? "Please select a product" : "Optional add-on"}
                    </p>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <SlotPickerModal
        open={!!openSlot}
        title={openSlot?.label ?? ""}
        items={openSlot ? openSlotItems : []}
        selectedId={openSlot ? selection[openSlot.slot_key]?.id ?? null : null}
        onClose={() => setOpenSlotKey(null)}
        onPick={(item) => {
          if (openSlot) setSlot(openSlot.slot_key, item);
          setOpenSlotKey(null);
        }}
        onClear={openSlot ? () => setSlot(openSlot.slot_key, null) : undefined}
      />
    </div>
  );
}