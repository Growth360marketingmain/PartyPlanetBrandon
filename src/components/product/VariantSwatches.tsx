type Props = {
  swatches: Array<[string, string]>;
  total?: number;
  size?: "sm" | "md";
};

/** Reusable color swatch row with overflow chip. */
const VariantSwatches = ({ swatches, total, size = "sm" }: Props) => {
  if (!swatches || swatches.length === 0) return null;
  const dim = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  const overflow = total !== undefined && total > swatches.length ? total - swatches.length : 0;
  return (
    <div className="flex items-center gap-1.5">
      {swatches.map(([name, hex]) => (
        <span
          key={name}
          title={name}
          className={`${dim} rounded-full border border-header-border/80 ring-1 ring-background hover:scale-110 transition-transform`}
          style={{ backgroundColor: hex }}
        />
      ))}
      {overflow > 0 && (
        <span className="text-[10px] font-medium text-foreground/55">+{overflow}</span>
      )}
    </div>
  );
};

export default VariantSwatches;