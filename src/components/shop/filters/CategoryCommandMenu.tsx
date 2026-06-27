import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronDown, LayoutGrid } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  useLiveWooCategories,
  type LiveWooNode,
} from "@/lib/woo/useLiveWooCategories";
import { decodeEntities } from "@/lib/woo/decodeEntities";
import { cn } from "@/lib/utils";

type Row = {
  slug: string;
  name: string;
  count: number;
  path: string[];
};

type Group = { hub: LiveWooNode; rows: Row[] };

const HIDDEN_SLUGS = new Set([
  "uncategorized",
  "latex-balloons-builder",
  "balloon-numbers-toppers",
  "balloon-shapes-bouquet",
  "balloon-weights-bouquet",
  "standard-bouquet-toppers",
  "super-shape-bouquet-toppers",
]);

function flatten(hub: LiveWooNode, parentChain: string[] = []): Row[] {
  const out: Row[] = [];
  for (const child of hub.children) {
    if (HIDDEN_SLUGS.has(child.slug)) continue;
    const path = [...parentChain, child.slug];
    out.push({
      slug: child.slug,
      name: decodeEntities(child.name),
      count: child.descendant_product_count || child.product_count || 0,
      path,
    });
    if (child.children?.length) out.push(...flatten(child, path));
  }
  return out;
}

export const CategoryCommandMenu = ({
  activePath,
}: {
  activePath?: string[];
}) => {
  const { tree } = useLiveWooCategories();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const activeKey = (activePath ?? []).join("/");
  const activeLabel = useMemo(() => {
    if (!activePath?.length) return "All Categories";
    const last = activePath[activePath.length - 1];
    // Try to resolve the display name from the tree.
    const stack: LiveWooNode[] = [...tree];
    while (stack.length) {
      const n = stack.pop()!;
      if (n.slug === last) return decodeEntities(n.name);
      stack.push(...n.children);
    }
    return last.replace(/-/g, " ");
  }, [activePath, tree]);

  const groups: Group[] = useMemo(() => {
    return tree
      .filter((h) => !HIDDEN_SLUGS.has(h.slug))
      .map((hub) => ({
        hub,
        rows: [
          {
            slug: hub.slug,
            name: `All ${decodeEntities(hub.name)}`,
            count: hub.descendant_product_count || hub.product_count || 0,
            path: [hub.slug],
          },
          ...flatten(hub, [hub.slug]),
        ],
      }))
      .filter((g) => g.rows.length > 1 || g.rows[0].count > 0);
  }, [tree]);

  const handleSelect = (path: string[]) => {
    setOpen(false);
    navigate(`/shop/${path.join("/")}`);
  };

  const Trigger = (
    <button
      type="button"
      className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-header-border/80 bg-card px-4 text-[13px] font-medium text-foreground shadow-sm transition-all hover:border-sage hover:bg-sage-soft/40"
      aria-haspopup="listbox"
      aria-expanded={open}
    >
      <LayoutGrid className="h-3.5 w-3.5 text-sage" aria-hidden />
      <span className="text-foreground/55">Category:</span>
      <span className="max-w-[10rem] truncate font-semibold">{activeLabel}</span>
      <ChevronDown className="h-3.5 w-3.5 text-foreground/55" aria-hidden />
    </button>
  );

  const CommandBody = (
    <Command className="rounded-xl">
      <CommandInput placeholder="Search 185+ categories…" />
      <CommandList className="max-h-[60vh]">
        <CommandEmpty>No categories found.</CommandEmpty>
        {groups.map((g) => (
          <CommandGroup
            key={g.hub.slug}
            heading={decodeEntities(g.hub.name)}
          >
            {g.rows.map((row) => {
              const key = row.path.join("/");
              const isActive = key === activeKey;
              return (
                <CommandItem
                  key={key}
                  value={`${row.name} ${key}`}
                  onSelect={() => handleSelect(row.path)}
                  className={cn(
                    "flex items-center justify-between gap-2",
                    isActive && "bg-sage-soft/70 font-semibold text-foreground",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {isActive && <Check className="h-3.5 w-3.5 flex-none text-sage" />}
                    <span className="truncate">{row.name}</span>
                  </span>
                  {row.count > 0 && (
                    <span className="flex-none text-[11px] tabular-nums text-foreground/45">
                      {row.count.toLocaleString()}
                    </span>
                  )}
                </CommandItem>
              );
            })}
          </CommandGroup>
        ))}
      </CommandList>
    </Command>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>{Trigger}</SheetTrigger>
        <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl p-0 pr-12">
          <SheetTitle className="px-5 pt-5 pb-2 text-[16px] font-semibold tracking-tight">
            Jump to category
          </SheetTitle>
          <div className="border-t border-header-border/50">
            {CommandBody}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{Trigger}</PopoverTrigger>
      <PopoverContent align="end" className="w-[360px] p-0 shadow-lg">
        {CommandBody}
      </PopoverContent>
    </Popover>
  );
};

export default CategoryCommandMenu;