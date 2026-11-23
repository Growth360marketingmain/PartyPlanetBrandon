import type { Product } from "@/lib/woo";

const titleCase = (s: string) =>
  s
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

/**
 * Up to four short facts for the purchase panel, taken only from real catalog
 * fields (brand, size, pack count, material). Nothing is invented: if the
 * product has none of these, the panel simply shows no list.
 */
export function getKeyFacts(
  product: Pick<Product, "brand" | "sizes" | "sizeGroup" | "packCount" | "material">,
  opts: { hasOptions?: boolean } = {},
): Array<[string, string]> {
  const facts: Array<[string, string]> = [];
  const brand = product.brand?.trim();
  if (brand) facts.push(["Brand", brand]);
  // When the shopper picks a size from options, the picker already shows it.
  if (!opts.hasOptions) {
    const sizes = (product.sizes ?? []).map((s) => s.trim()).filter(Boolean);
    if (sizes.length === 1) facts.push(["Size", sizes[0]]);
    else if (sizes.length === 0 && product.sizeGroup?.trim()) facts.push(["Size", titleCase(product.sizeGroup)]);
  }
  if (product.packCount && product.packCount > 1) facts.push(["Pack of", String(product.packCount)]);
  const material = (product.material ?? []).map((m) => m.trim()).filter(Boolean);
  if (material.length) facts.push(["Material", material.map(titleCase).join(", ")]);
  return facts.slice(0, 4);
}
