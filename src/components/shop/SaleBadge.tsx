export const SaleBadge = ({ price, salePrice }: { price: number; salePrice: number }) => {
  const pct = Math.round(((price - salePrice) / price) * 100);
  return (
    <span className="absolute left-3 top-3 z-10 rounded-full bg-badge-red px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-md">
      -{pct}% Sale
    </span>
  );
};

export default SaleBadge;