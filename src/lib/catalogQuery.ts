// Pure helpers for Concierge and style_me catalog searches. No imports, so the MCP bundle can use them too.

const GENDER_WORD = /\b(women'?s|womens|men'?s|mens|unisex)\b/i;

/** Add "women's" in front of a catalog query unless the shopper already named a gender (e.g. "men's blazer"). */
export function genderedQuery(query: string, gender = "women's"): string {
  const q = query.trim();
  return GENDER_WORD.test(q) ? q : `${gender} ${q}`;
}

/** Reorder results so each brand appears once before any brand repeats. Order within each pass is kept. */
export function brandVariety<T>(items: T[], brandOf: (item: T) => string | null | undefined): T[] {
  const first: T[] = [];
  const rest: T[] = [];
  const brands = new Set<string>();
  for (const item of items) {
    const b = (brandOf(item) ?? "").trim().toLowerCase();
    if (b && brands.has(b)) { rest.push(item); continue; }
    if (b) brands.add(b);
    first.push(item);
  }
  return [...first, ...rest];
}
