// Closet: the signed-in user's saved looks (newest first), or a sign-in prompt when signed out.
// Each look is the snapshot saved from Results; prices are as they were when saved.
import { useEffect, useState } from "react";
import { ExternalLink, Loader2, Trash2 } from "lucide-react";
import { V2 } from "@/lib/redesign";
import { signOut, useSession } from "@/lib/auth";
import { deleteLook, listLooks, type SavedLook } from "@/lib/savedLooks";
import { formatPrice } from "@/lib/shopCatalog";
import SignUpSheet from "@/components/auth/SignUpSheet";

const display = { fontFamily: V2.display, fontWeight: 800 } as const;
const label = "text-[11px] font-bold uppercase tracking-[0.12em]";
const TIER: Record<string, string> = { budget: "Budget", midRange: "Mid", luxury: "Splurge", vintage: "Vintage", mix: "Your mix" };
const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function SavedLooks({ justSaved }: { justSaved: "1" | "0" | null }) {
  const session = useSession();
  const [looks, setLooks] = useState<SavedLook[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [signIn, setSignIn] = useState(false);

  useEffect(() => {
    if (!session) { setLooks(null); return; }
    let live = true;
    listLooks().then((l) => { if (live) setLooks(l); });
    return () => { live = false; };
  }, [session, justSaved]);

  // Arriving from a save (or a "See saved looks" link): bring the list into view once it's loaded.
  useEffect(() => {
    if (looks === null || !(justSaved || window.location.hash === "#saved-looks")) return;
    document.getElementById("saved-looks")?.scrollIntoView({ block: "start" });
  }, [looks, justSaved]);

  const remove = async (id: string) => {
    if (await deleteLook(id)) setLooks((l) => l?.filter((x) => x.id !== id) ?? null);
  };

  if (session === undefined) return null;

  return (
    <section id="saved-looks" aria-labelledby="saved-h" className="mb-10 scroll-mt-28">
      <div className="flex items-baseline justify-between gap-4 border-b pb-3" style={{ borderColor: V2.ink }}>
        <h2 id="saved-h" className="text-[22px] uppercase" style={display}>Saved looks</h2>
        {session
          ? <button onClick={() => signOut()} className="min-h-[44px] text-[13px] font-semibold underline">Sign out</button>
          : <button onClick={() => setSignIn(true)} className="min-h-[44px] text-[13px] font-semibold underline">Sign in</button>}
      </div>

      {justSaved === "1" && session && <p role="status" className="mt-3 px-4 py-3 text-[14px] font-bold" style={{ background: V2.okBg, color: V2.okText }}>Look saved. It's here whenever you want it.</p>}
      {justSaved === "0" && session && <p role="alert" className="mt-3 px-4 py-3 text-[14px] font-bold" style={{ background: V2.sand }}>You're signed in, but that look didn't save. Match it again and tap Save.</p>}

      {!session ? (
        <p className="mt-4 text-[15px] leading-relaxed" style={{ color: V2.muted }}>
          Sign in to keep looks you match here, with every piece link and your sizes.
        </p>
      ) : looks === null ? (
        <p className="mt-6 flex items-center gap-2 text-[14px]" style={{ color: V2.muted }}><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />Loading your looks…</p>
      ) : looks.length === 0 ? (
        <p className="mt-4 text-[15px] leading-relaxed" style={{ color: V2.muted }}>No saved looks yet. Match an outfit and tap Save this look.</p>
      ) : (
        <ul className="mt-2">
          {looks.map((l) => {
            const total = l.pieces.reduce((s, x) => s + (x.price?.amount ?? 0), 0);
            const expanded = open === l.id;
            return (
              <li key={l.id} className="py-4 border-b" style={{ borderColor: V2.line }}>
                <div className="flex gap-3.5 items-center">
                  <div className="relative w-16 h-20 flex-shrink-0" style={{ background: V2.sand }}>
                    {l.pieces.slice(0, 2).map((x, i) => (
                      <img key={i} src={x.imageUrl} alt="" loading="lazy" className="absolute w-9 h-11 object-cover bg-white" style={i === 0 ? { left: 6, top: 6 } : { right: 6, bottom: 6 }} />
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={label} style={{ color: V2.accent }}>{[l.aesthetic, TIER[l.tier]].filter(Boolean).join(" · ")}</p>
                    <p className="text-[17px] font-bold leading-snug truncate">{l.name}</p>
                    <p className="text-[13px]" style={{ color: V2.muted }}>{l.pieces.length} {l.pieces.length === 1 ? "piece" : "pieces"} · {usd(total)} when saved</p>
                  </div>
                  <button onClick={() => setOpen(expanded ? null : l.id)} aria-expanded={expanded}
                    className="min-h-[44px] px-3 border text-[12px] font-bold uppercase tracking-[0.08em]" style={{ borderColor: V2.ink }}>
                    {expanded ? "Hide" : "Pieces"}
                  </button>
                </div>
                {expanded && (
                  <div className="mt-3">
                    {l.pieces.map((x, i) => (
                      <div key={i} className="flex items-center gap-3 py-2.5 border-t" style={{ borderColor: V2.line }}>
                        <img src={x.imageUrl} alt="" loading="lazy" className="w-12 h-14 object-cover bg-white flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className={label} style={{ color: V2.muted }}>{x.category}{x.size ? ` · size ${x.size}` : ""}</p>
                          <p className="text-[14px] font-semibold leading-snug line-clamp-1">{x.title}</p>
                          <p className="text-[13px]">{[x.brand, formatPrice(x.price)].filter(Boolean).join(" · ")}</p>
                        </div>
                        <a href={x.productUrl} target="_blank" rel="noopener noreferrer"
                          className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-white flex-shrink-0" style={{ background: V2.fill }}>
                          Shop <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-2">
                      <p className="text-[12px]" style={{ color: V2.muted }}>Prices as saved. Check the store for today's price and stock.</p>
                      <button onClick={() => remove(l.id)} className="min-h-[44px] px-2 inline-flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: V2.redInk }}>
                        <Trash2 className="w-4 h-4" aria-hidden="true" />Remove
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <SignUpSheet open={signIn} onOpenChange={setSignIn} snapshot={null} />
    </section>
  );
}
