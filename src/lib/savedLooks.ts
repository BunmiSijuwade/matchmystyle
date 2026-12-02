// Saved looks and saved sizes for signed-in users (tables in drizzle/migrations/0001_saved_looks.sql, RLS-scoped
// to the signed-in user). A saved look is a snapshot of products the Results page already showed, so it can't
// hold a product the catalog didn't return. Signing in can leave the page (Google, email link), so the look to
// save waits in localStorage as a "pending save" and is saved once the user is back and signed in.
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { DetectedItem } from "@/contexts/AnalysisContext";
import type { LookPiece } from "@/lib/assembleLook";

export type SavedTier = "budget" | "midRange" | "luxury" | "vintage" | "mix";

export interface SavedPiece {
  category: string;
  title: string;
  brand: string | null;
  price: { amount: number; currency: string };
  imageUrl: string;
  productUrl: string;
  size: string | null;
}

export interface LookSnapshot {
  name: string;
  aesthetic: string | null;
  tier: SavedTier;
  pieces: SavedPiece[];
}

export interface SavedLook extends LookSnapshot {
  id: string;
  createdAt: string;
}

const MAX_PIECES = 12;
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n) : s);

/** The look as shown (removed pieces left out), or null when there's nothing to save. */
export function snapshotLook(args: {
  pieces: (LookPiece & { removed?: boolean })[];
  name: string;
  tier: SavedTier;
  aesthetic: string | null;
  sizeFor: (item: DetectedItem) => string | null;
}): LookSnapshot | null {
  const pieces: SavedPiece[] = args.pieces
    .filter((x) => !x.removed && x.product)
    .slice(0, MAX_PIECES)
    .map((x) => ({
      category: clip(x.item.category, 60),
      title: clip(x.product!.title, 200),
      brand: x.product!.merchantName ? clip(x.product!.merchantName, 80) : null,
      price: { amount: x.product!.price.amount, currency: x.product!.price.currency },
      imageUrl: x.product!.imageUrl,
      productUrl: x.product!.productUrl,
      size: args.sizeFor(x.item),
    }));
  if (!pieces.length) return null;
  return { name: clip(args.name, 120), aesthetic: args.aesthetic ? clip(args.aesthetic, 80) : null, tier: args.tier, pieces };
}

// ---- Pending save (survives the trip to Google or the email link) ----

export const PENDING_KEY = "mms_pending_save";
const PENDING_TTL_MS = 24 * 60 * 60 * 1000;

export function stashPending(snapshot: LookSnapshot) {
  try { localStorage.setItem(PENDING_KEY, JSON.stringify({ at: Date.now(), snapshot })); } catch { /* storage blocked: the look just isn't kept */ }
}

export function readPending(): LookSnapshot | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (!p?.snapshot || typeof p.at !== "number" || Date.now() - p.at > PENDING_TTL_MS) { clearPending(); return null; }
    const s = p.snapshot as LookSnapshot;
    return Array.isArray(s.pieces) && s.pieces.length ? s : null;
  } catch { return null; }
}

export function clearPending() {
  try { localStorage.removeItem(PENDING_KEY); } catch { /* ignore */ }
}

// ---- Database ----

// The new tables aren't in the auto-generated Database types yet, so talk to them untyped.
const db = supabase as unknown as SupabaseClient;

export async function saveLook(s: LookSnapshot): Promise<{ id: string } | { error: string }> {
  const { data, error } = await db.from("saved_looks")
    .insert({ name: s.name, aesthetic: s.aesthetic, tier: s.tier, pieces: s.pieces })
    .select("id").single();
  if (error || !data) return { error: error?.message?.includes("limit reached") ? "You've saved 200 looks. Remove one to save more." : "Couldn't save this look. Try again." };
  return { id: (data as { id: string }).id };
}

export async function listLooks(): Promise<SavedLook[]> {
  const { data, error } = await db.from("saved_looks")
    .select("id, name, aesthetic, tier, pieces, created_at")
    .order("created_at", { ascending: false }).limit(200);
  if (error || !Array.isArray(data)) return [];
  return data.map((r) => ({ id: r.id, name: r.name, aesthetic: r.aesthetic, tier: r.tier, pieces: r.pieces ?? [], createdAt: r.created_at }));
}

export async function deleteLook(id: string): Promise<boolean> {
  const { error } = await db.from("saved_looks").delete().eq("id", id);
  return !error;
}

// ---- Sizes ----

const PROFILE_KEY = "matchmystyle_profile";

/** Sizes follow the account: this device's sizes win when it has any, else the account's come down to it. */
export async function syncSizes(): Promise<void> {
  let local: Record<string, unknown> | null = null;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    const p = raw ? JSON.parse(raw) : null;
    if (p && typeof p === "object" && Object.values(p).some((v) => (Array.isArray(v) ? v.length > 0 : typeof v === "string" && v.trim() !== "" && v !== "cm" && v !== "USD"))) local = p;
  } catch { /* unreadable: treat as none */ }

  if (local) {
    await db.from("user_sizes").upsert({ sizes: local, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    return;
  }
  const { data } = await db.from("user_sizes").select("sizes").maybeSingle();
  const remote = (data as { sizes?: unknown } | null)?.sizes;
  if (remote && typeof remote === "object") {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(remote)); } catch { /* ignore */ }
  }
}
