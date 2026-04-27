import { Plus } from "lucide-react";
import { useCart, formatMoney } from "@/lib/cart";

const upsells = [
  {
    id: "upsell-confetti",
    slug: "rainbow-confetti-cannon",
    name: "Rainbow Confetti Cannon",
    price: 8.99,
    image: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=200&q=70",
  },
  {
    id: "upsell-banner",
    slug: "happy-birthday-banner",
    name: "Happy Birthday Banner",
    price: 6.5,
    image: "https://images.unsplash.com/photo-1464347744102-11db6282f854?auto=format&fit=crop&w=200&q=70",
  },
  {
    id: "upsell-candles",
    slug: "gold-numeral-candles",
    name: "Gold Numeral Candles",
    price: 4.99,
    image: "https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&w=200&q=70",
  },
];

const CartUpsells = () => {
  const { items, addItem } = useCart();
  const inCart = new Set(items.map((i) => i.id));
  const list = upsells.filter((u) => !inCart.has(u.id));
  if (list.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-[12px] font-bold uppercase tracking-[0.08em] text-foreground">
          You might also love
        </h3>
      </div>
      <ul className="mt-3 space-y-2">
        {list.slice(0, 3).map((u) => (
          <li
            key={u.id}
            className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2"
          >
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
              <img src={u.image} alt={u.name} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-foreground">{u.name}</p>
              <p className="text-[12px] text-muted-foreground">{formatMoney(u.price)}</p>
            </div>
            <button
              type="button"
              onClick={() => addItem(u)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-background hover:bg-sage hover:text-sage-foreground transition-colors"
              aria-label={`Add ${u.name}`}
            >
              <Plus className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CartUpsells;
