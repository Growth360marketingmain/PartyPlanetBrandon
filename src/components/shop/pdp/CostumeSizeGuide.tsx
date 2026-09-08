import { useState } from "react";
import { Ruler } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  COSTUME_SIZE_GROUPS,
  SIZE_GUIDE_FIT_NOTE,
  type SizeGroupId,
} from "@/lib/costume-sizing";

export const CostumeSizeTables = ({
  defaultGroup = "women",
  className,
}: {
  defaultGroup?: SizeGroupId;
  className?: string;
}) => {
  const [active, setActive] = useState<SizeGroupId>(defaultGroup);
  const group = COSTUME_SIZE_GROUPS.find((g) => g.id === active) ?? COSTUME_SIZE_GROUPS[0];

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <div className="flex flex-wrap gap-2">
        {COSTUME_SIZE_GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActive(g.id)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors",
              g.id === active
                ? "border-transparent bg-foreground text-background"
                : "border-border-subtle bg-card text-foreground/65 hover:border-foreground/25 hover:text-foreground",
            )}
          >
            {g.label}
          </button>
        ))}
      </div>

      <p className="text-[12.5px] text-foreground/60">{group.blurb}</p>

      <div className="overflow-x-auto rounded-2xl border border-border-subtle">
        <table className="w-full min-w-[420px] border-collapse text-[13.5px]">
          <thead>
            <tr className="bg-foreground/[0.04]">
              {group.columns.map((c) => (
                <th
                  key={c}
                  className="whitespace-nowrap px-3.5 py-3 text-left text-[11px] font-bold uppercase tracking-[0.1em] text-foreground/70"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {group.rows.map((row, i) => (
              <tr key={row[0]} className={cn("border-t border-border-subtle", i % 2 === 1 && "bg-foreground/[0.015]")}>
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={cn(
                      "whitespace-nowrap px-3.5 py-2.5 tabular-nums text-foreground/75",
                      j === 0 && "font-semibold text-foreground",
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border-subtle bg-card/60 p-4">
          <h4 className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-foreground/70">
            How to measure
          </h4>
          <ol className="mt-3 space-y-2">
            {group.measure.map((m, i) => (
              <li key={m} className="flex items-start gap-2.5 text-[13px] leading-[1.5] text-foreground/75">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage/12 text-[11px] font-bold text-sage ring-1 ring-sage/15">
                  {i + 1}
                </span>
                <span>{m}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-2xl border border-border-subtle bg-sage-soft/50 p-4">
          <h4 className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-foreground/70">
            Important fit note
          </h4>
          <p className="mt-3 text-[13px] leading-[1.55] text-foreground/75">{SIZE_GUIDE_FIT_NOTE}</p>
          {group.note && (
            <p className="mt-2 text-[12px] leading-[1.5] text-foreground/60">{group.note}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export const CostumeSizeGuide = ({ defaultGroup = "women" }: { defaultGroup?: SizeGroupId }) => (
  <Dialog>
    <DialogTrigger asChild>
      <button
        type="button"
        className="inline-flex w-fit items-center gap-1.5 text-[12.5px] font-semibold text-sage underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        <Ruler className="h-3.5 w-3.5" strokeWidth={2.25} />
        Costume size guide
      </button>
    </DialogTrigger>
    <DialogContent className="max-h-[88vh] max-w-3xl overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="font-display text-[22px] tracking-[-0.015em]">
          Costume size guide
        </DialogTitle>
      </DialogHeader>
      <CostumeSizeTables defaultGroup={defaultGroup} className="mt-2" />
    </DialogContent>
  </Dialog>
);

export default CostumeSizeGuide;
