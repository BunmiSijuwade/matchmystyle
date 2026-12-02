// The light sign-up: an emailed link, no password. A bottom sheet on phones, a centered panel on
// desktop. With a look passed in, it keeps that look waiting so it's saved the moment they're signed in.
import { useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Check, Loader2, X } from "lucide-react";
import { V2 } from "@/lib/redesign";
import { sendEmailLink } from "@/lib/auth";
import { stashPending, type LookSnapshot } from "@/lib/savedLooks";

const display = { fontFamily: V2.display, fontWeight: 800 } as const;
const BENEFITS = [
  "This look and every piece link, any time",
  "Your sizes, so the next search starts matched",
  "All your saved looks in one place",
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The look to save after sign-in; null opens it as a plain sign-in. */
  snapshot: LookSnapshot | null;
}

export default function SignUpSheet({ open, onOpenChange, snapshot }: Props) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  useEffect(() => { if (open) { setError(null); setSentTo(null); setBusy(false); } }, [open]);

  const emailLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setBusy(true);
    if (snapshot) stashPending(snapshot);
    const { error } = await sendEmailLink(email);
    setBusy(false);
    if (error) setError(error);
    else setSentTo(email.trim());
  };

  const thumbs = snapshot?.pieces.slice(0, 2) ?? [];

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50" style={{ background: "rgba(10,30,50,0.55)" }} />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed z-50 inset-x-0 bottom-0 max-h-[92vh] overflow-y-auto px-6 pt-3 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[440px] sm:pt-6"
          style={{ background: V2.card, color: V2.ink, paddingBottom: "max(28px, env(safe-area-inset-bottom))" }}>
          <div aria-hidden="true" className="sm:hidden mx-auto mb-4 w-10 h-1 rounded-full" style={{ background: V2.line }} />
          <DialogPrimitive.Close aria-label="Close" className="absolute right-3 top-3 w-11 h-11 flex items-center justify-center">
            <X className="w-5 h-5" aria-hidden="true" />
          </DialogPrimitive.Close>

          <div className="flex items-center gap-3.5 pr-10">
            {thumbs.length > 0 && (
              <div className="relative w-16 h-20 flex-shrink-0" style={{ background: V2.sand }}>
                {thumbs.map((t, i) => (
                  <img key={i} src={t.imageUrl} alt="" className="absolute w-9 h-11 object-cover bg-white"
                    style={i === 0 ? { left: 6, top: 6 } : { right: 6, bottom: 6 }} />
                ))}
              </div>
            )}
            <div className="min-w-0">
              {snapshot && (
                <p className="text-[11px] font-bold uppercase tracking-[0.12em]" style={{ color: V2.accent }}>
                  {snapshot.name} · {snapshot.pieces.length} {snapshot.pieces.length === 1 ? "piece" : "pieces"}
                </p>
              )}
              <DialogPrimitive.Title className="text-[26px] leading-tight uppercase" style={display}>
                {snapshot ? "Save this look" : "Sign in"}
              </DialogPrimitive.Title>
            </div>
          </div>

          {sentTo ? (
            <div role="status" className="mt-6 flex flex-col gap-3">
              <p className="text-[18px] font-bold">Check your email</p>
              <p className="text-[15px] leading-relaxed" style={{ color: V2.muted }}>
                We sent a sign-in link to <strong style={{ color: V2.ink }}>{sentTo}</strong>. Open it on this device{snapshot ? " and your look is saved" : ""}.
              </p>
              <button onClick={() => setSentTo(null)} className="self-start min-h-[44px] text-[14px] font-semibold underline">Use a different email</button>
            </div>
          ) : (
            <>
              <ul className="mt-5 flex flex-col gap-2.5 text-[14px] leading-snug">
                {BENEFITS.map((b) => (
                  <li key={b} className="flex gap-2.5"><Check className="w-[18px] h-[18px] flex-shrink-0 mt-px" style={{ color: V2.gold }} aria-hidden="true" />{b}</li>
                ))}
              </ul>

              <div className="mt-6 flex flex-col gap-2.5">
                <form onSubmit={emailLink} className="flex flex-col gap-2.5">
                  <label htmlFor="signup-email" className="text-[13px] font-semibold">Email</label>
                  <input id="signup-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com" className="h-12 px-3.5 border text-[16px] outline-none focus:border-[1.5px]" style={{ borderColor: V2.muted }} />
                  <button type="submit" disabled={busy || !email.trim()}
                    className="min-h-[50px] flex items-center justify-center gap-2.5 text-white text-[15px] font-bold disabled:opacity-50" style={{ background: V2.fill }}>
                    {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    Email me a sign-in link
                  </button>
                </form>
                {error && <p role="alert" className="text-[14px] font-semibold" style={{ color: V2.redInk }}>{error}</p>}
              </div>
            </>
          )}

          <div className="mt-5 flex flex-col items-center gap-1">
            <p className="text-[12px] text-center leading-relaxed" style={{ color: V2.muted }}>No password. We never save your uploaded photo, only the pieces you keep.</p>
            <DialogPrimitive.Close className="min-h-[44px] text-[14px] font-semibold">Not now, keep browsing</DialogPrimitive.Close>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
