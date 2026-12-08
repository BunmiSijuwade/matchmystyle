// The soft sign-up ask on Your look: shown after a result, never before. Signed out, it's the caramel "Keep what you
// just found" card (phone) or band (desktop) that opens the sign-up sheet; "Not now" hides it for this visit.
// Signed in, it's a plain Save button. Presentation only: Results owns the session and the save.
import { Bookmark, Check, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { V2 } from "@/lib/redesign";

export type SaveState = "signedOut" | "idle" | "saving" | "saved" | "error";

interface Props {
  state: SaveState;
  layout: "card" | "band";
  onSave: () => void;
  onDismiss: () => void;
}

const display = { fontFamily: V2.display, fontWeight: 800 } as const;
const SOFT = V2.onCaramel;

export default function SaveAsk({ state, layout, onSave, onDismiss }: Props) {
  if (state !== "signedOut") {
    return (
      <div className={`flex flex-wrap items-center gap-3 ${layout === "band" ? "mt-10" : "mt-5"}`}>
        <button onClick={onSave} disabled={state === "saving" || state === "saved"}
          className="min-h-[48px] px-5 border-[1.5px] inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.1em] disabled:opacity-100"
          style={state === "saved" ? { borderColor: V2.fill, background: V2.fill, color: V2.paper } : { borderColor: V2.ink }}>
          {state === "saving" ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            : state === "saved" ? <Check className="w-4 h-4" aria-hidden="true" /> : <Bookmark className="w-4 h-4" aria-hidden="true" />}
          {state === "saved" ? "Saved" : "Save this look"}
        </button>
        {state === "saved" && <Link to="/profile#saved-looks" className="min-h-[44px] inline-flex items-center text-[14px] font-semibold underline">See saved looks</Link>}
        {state === "error" && <p role="alert" className="text-[14px] font-semibold" style={{ color: V2.redInk }}>Couldn't save this look. Try again.</p>}
      </div>
    );
  }

  const heading = (
    <div className="flex flex-col gap-1.5">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em]" style={{ color: SOFT }}>Don't lose this look</p>
      <h2 id={`keep-${layout}`} className={`${layout === "band" ? "text-[30px]" : "text-[24px]"} leading-[1.05] uppercase`} style={{ ...display, color: "#FFFFFF" }}>Keep what you just found</h2>
    </div>
  );
  const save = (
    <button onClick={onSave} className="min-h-[52px] px-5 w-full flex items-center gap-3 text-[15px] font-bold" style={{ background: V2.paper, color: V2.ink }}>
      <Bookmark className="w-5 h-5" aria-hidden="true" />Save this look
    </button>
  );
  const note = <p className="text-[13px]" style={{ color: SOFT }}>Free. Just your email, no password.</p>;
  const notNow = (
    <button onClick={onDismiss} className="min-h-[44px] px-1 text-[13px] font-semibold underline" style={{ color: V2.paper }}>Not now</button>
  );

  if (layout === "band") {
    return (
      <section aria-labelledby="keep-band" className="mt-12 px-9 py-8 flex flex-wrap items-center gap-x-12 gap-y-5" style={{ background: V2.caramel, color: V2.paper }}>
        <div className="flex-[1_1_320px]">{heading}</div>
        <div className="flex-[1_1_360px] flex flex-col gap-2">
          {save}
          <div className="flex items-center justify-between gap-3">{note}{notNow}</div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="keep-card" className="mt-6 px-5 pt-5 pb-3 flex flex-col gap-3.5" style={{ background: V2.caramel, color: V2.paper }}>
      {heading}
      {save}
      <div className="flex items-center justify-between gap-3">{note}{notNow}</div>
    </section>
  );
}
