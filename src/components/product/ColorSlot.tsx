import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type LatexColor = { id: string; name: string; hex: string };

type Props = {
  index: number;
  value: LatexColor | null;
  colors: LatexColor[];
  onChange: (color: LatexColor) => void;
};

const ColorSlot = ({ index, value, colors, onChange }: Props) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Latex balloon ${index + 1}${value ? `: ${value.name}` : " — choose color"}`}
          className={cn(
            "relative flex h-[68px] w-full min-w-[56px] flex-col items-center justify-center gap-1 rounded-[12px] border bg-white px-2 py-2 transition-all",
            "ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] hover:-translate-y-0.5",
            value ? "border-transparent" : "border-dashed border-muted-foreground/40",
          )}
        >
          <span
            aria-hidden
            className="inline-block h-9 w-9 rounded-full ring-1 ring-black/10"
            style={{ backgroundColor: value?.hex ?? "transparent" }}
          />
          <span className="text-[10px] font-medium text-muted-foreground">#{index + 1}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="center">
        <div className="flex gap-2">
          {colors.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onChange(c)}
              aria-label={c.name}
              className={cn(
                "h-10 w-10 rounded-full ring-1 ring-black/15 transition-transform hover:scale-110",
                value?.id === c.id && "ring-2 ring-primary ring-offset-2",
              )}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default ColorSlot;