// Make It Mine (Dec 17, 2026): turns a Look (a dated editorial snapshot) into the pieces the results screen works on,
// with no AI call. Each piece becomes an item to match (so Budget, Mid and swap options come from the normal
// shopify-catalog searches), and the look's own products become the starting picks. Vintage pieces are marked as
// one-of-a-kind secondhand finds; a sold piece has no pick and is matched like any other item.
import type { DetectedItem } from "@/contexts/AnalysisContext";
import type { CatalogProduct } from "@/lib/shopCatalog";
import { lookImg, type ShopLook } from "@/content/looks/types";

export type FromLook = { slug: string; title: string; picks: Record<string, CatalogProduct> };

const KINDS: [RegExp, string][] = [
  [/earring|necklace|bracelet|ring\b|bow clip|hair clip/i, "Jewelry"],
  [/\bbag\b|clutch|tote|purse/i, "Bag"],
  [/boot|loafer|mary jane|sneaker|shoe|pump|heel|sandal|flats?\b|mule|trainer|adidas/i, "Shoes"],
  [/dress|slip midi|slip maxi|\bgown\b/i, "Dress"],
  [/skirt/i, "Skirt"],
  [/jeans|cords|trouser|pant|leggings/i, "Pants"],
  [/cardigan|sweater|jumper|turtleneck|knit/i, "Sweater"],
  [/coat|jacket|blazer|shearling|bomber|parka/i, "Outerwear"],
  [/shirt|blouse|top|tank|tee|bodysuit|camisole/i, "Top"],
  [/scarf|hat|beret|belt|glove|tights/i, "Accessory"],
];
export const pieceKind = (name: string) => KINDS.find(([re]) => re.test(name))?.[1] ?? "Accessory";

export function lookToItems(look: ShopLook): { items: DetectedItem[]; fromLook: FromLook } {
  const items: DetectedItem[] = [];
  const picks: Record<string, CatalogProduct> = {};
  for (const p of look.pieces) {
    const id = `look-${p.img}`;
    // The name without the color after a comma ("Mohair cardigan, navy") reads better as search words with the color first.
    const [base, color = ""] = p.name.split(/,\s*/);
    items.push({ id, category: pieceKind(p.name), description: base, color, style: "", estimatedPrice: "", searchQuery: `${color} ${base}`.trim() });
    if (p.sold) continue;
    picks[id] = {
      key: `look:${look.slug}:${p.img}`,
      title: p.name,
      imageUrl: lookImg(look, `${p.img}.webp`),
      price: { amount: Math.round(p.price * 100), currency: "USD" },
      merchantName: p.shop,
      productUrl: p.url,
      ...(p.vintage ? { secondhand: { vintage: true, size: p.size ?? null, fits: false, shipping: null, overseas: p.vintage !== "US" } } : {}),
    };
  }
  return { items, fromLook: { slug: look.slug, title: look.title, picks } };
}
