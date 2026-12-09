import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { entries } from "@/content/journal";
import { LOOKS_META, looks } from "@/content/looks";
import { lookPath } from "@/content/looks/types";
import { GIFTS_META } from "@/content/gifts";

const BASE = "https://matchmystyle.app";

type Meta = { title: string; description: string; noindex?: boolean };

const PAGES: Record<string, Meta> = {
  "/": {
    title: "MatchMyStyle: shop any outfit in your size",
    description:
      "Upload a photo of any outfit. MatchMyStyle finds similar pieces in your size at Budget, Mid and Splurge prices, plus links to search for them vintage.",
  },
  "/analyzer": {
    title: "Find clothes from a picture | MatchMyStyle",
    description:
      "Upload a photo of any outfit to find the clothes in it. We spot each piece and pull similar ones to shop in your size, at three prices, plus vintage search links.",
  },
  "/concierge": {
    title: "Shopping Concierge | MatchMyStyle",
    description:
      "Tell the concierge what you're dressing for and get a full look built from real products, with swaps, budgets and a shareable look card.",
  },
  "/aesthetics": {
    title: "Style aesthetics guide | MatchMyStyle",
    description:
      "Twelve New York aesthetics, from Brownstone Minimal to Bushwick Experimental: what each one is, its signature pieces and how to wear it.",
  },
  "/journal": {
    title: "Journal | MatchMyStyle",
    description: "Style notes from MatchMyStyle: how to wear it, what to pair it with, and real pieces to shop in your size.",
  },
  ...Object.fromEntries(entries.map(({ article }) => [article.path, { title: article.seoTitle, description: article.description }])),
  "/looks": { title: LOOKS_META.title, description: LOOKS_META.description },
  [GIFTS_META.path]: { title: GIFTS_META.title, description: GIFTS_META.description },
  ...Object.fromEntries(looks.map((l) => [lookPath(l), { title: l.seoTitle, description: l.description }])),
  "/profile": {
    title: "My Profile and Sizes | MatchMyStyle",
    description:
      "Save your height, clothing size, body measurements and shoe size so every look MatchMyStyle builds is matched to your fit.",
    noindex: true,
  },
  "/about": {
    title: "About MatchMyStyle",
    description: "What MatchMyStyle does and why: find every piece of an outfit and shop similar ones in your size, with secondhand search links. Plus answers to common questions.",
  },
  "/privacy": {
    title: "Privacy | MatchMyStyle",
    description: "How MatchMyStyle handles your photos, saved measurements and store links, in plain language.",
  },
  "/terms": {
    title: "Terms | MatchMyStyle",
    description: "The plain-language terms for using MatchMyStyle.",
  },
  "/results": {
    title: "Your Look | MatchMyStyle",
    description: "Your analyzed outfit, rebuilt from real products in your size at Budget, Mid and Splurge prices, plus vintage search links.",
    noindex: true,
  },
};

const NOT_FOUND: Meta = {
  title: "Page not found | MatchMyStyle",
  description: "This page doesn't exist. Head back to MatchMyStyle to shop any outfit in your size.",
  noindex: true,
};

/** Per-route title, description, canonical and social tags. */
export default function PageMeta() {
  const { pathname } = useLocation();
  const key = pathname.startsWith("/results") ? "/results" : pathname.replace(/\/+$/, "") || "/";
  const meta = PAGES[key] ?? NOT_FOUND;
  const url = `${BASE}${key === "/" ? "/" : key}`;
  return (
    <Helmet>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      {meta.noindex && <meta name="robots" content="noindex" />}
    </Helmet>
  );
}
