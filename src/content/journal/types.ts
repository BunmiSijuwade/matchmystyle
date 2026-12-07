// Shapes shared by every Journal article. Pure types and one helper, no imports, so vite.config.ts can load them too.

export type Placed = { img: string; alt: string; left: number; top: number; width: number; rot?: number };
export type Pick = { role: string; brand: string; name: string; price: string; url: string; label: string; left: number; top: number; disruptor?: boolean };
export type Tile = { role: string; brand: string; name: string; note: string; price: string; url: string; img: string };
export type Look = {
  id: string; kicker: string; title: string; total: string; bg: string; palette: string[];
  /** Optional "Make it yours" request; opens the Concierge at /concierge?q= (one AI plan per click). Max 300 chars. */
  prompt?: string;
  placed: Placed[]; picks: Pick[]; tiers?: { label: string; total: string; note: string; tiles: Tile[] }[];
};
export type Section = { id: string; heading?: string; paragraphs: string[]; look?: string };

export type Article = {
  slug: string; path: string; title: string; seoTitle: string; description: string; dek: string; kicker: string;
  author: string; published: string; modified: string; dateLabel: string; readTime: string;
  hero: { src: string; alt: string }; ogImage: string; pricesChecked: string; keywords: string[];
  /** "overlay": title on the hero, boxed rules, each look after its text. "stacked": title above the hero, plain rules, each look before its text. */
  layout: "overlay" | "stacked";
  rulesTitle: string; rules: { name: string; text: string }[]; rulesNote?: string;
  takeaways?: string[];
  pullQuote: string;
  /** Section id the pull quote follows. */
  quoteAfter: string;
  sections: Section[];
  faq: { q: string; a: string }[];
  aesthetic?: { name: string; href: string };
  /** Replaces the default buttons with one that opens the Concierge with this request. Max 300 chars. */
  cta?: { label: string; prompt: string };
  references?: string;
};

export type JournalEntry = { article: Article; looks: Look[] };

/** Concierge link that starts a plan from a prompt. */
export const conciergeHref = (prompt: string) => `/concierge?q=${encodeURIComponent(prompt)}`;
