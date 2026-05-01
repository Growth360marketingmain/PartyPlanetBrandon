export const SaleBadge = ({ price, salePrice }: { price: number; salePrice: number }) => {
  const pct = Math.round(((price - salePrice) / price) * 100);
  return (
    <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-badge-red px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-md ring-2 ring-white/40">
      −{pct}% Off
    </span>
  );
};

export default SaleBadge;