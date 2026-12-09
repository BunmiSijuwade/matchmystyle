// "Three ways to get dressed" (Dec 8, 2026): the app's services, usable right on Home. A photo goes to the Analyzer
// (nothing is sent to AI until it's confirmed there), words go to the Concierge, and browsing goes to /looks.
import { useRef, useState, type DragEvent, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Upload } from "lucide-react";
import { composerTarget } from "@/lib/composerTarget";
import { setPendingPhoto } from "@/lib/pendingPhoto";
import { ED } from "@/components/home/v2/editorial";
import SeeItWork from "@/components/home/v2/SeeItWork";

const button = "w-full min-h-[52px] px-6 flex items-center justify-center text-[15px] font-bold";
const buttonStyle = { background: ED.fill, color: "#FFFFFF" };

function Way({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <li className="flex flex-col bg-white p-5 sm:p-7" style={{ color: ED.ink }}>
      <h3 className="m-0 text-[30px] lg:text-[40px] leading-[1.05]" style={{ fontFamily: ED.serif, fontWeight: 400 }}>{title}</h3>
      <p className="mt-2 mb-5 text-[16px] leading-relaxed" style={{ color: ED.body }}>{text}</p>
      <div className="mt-auto">{children}</div>
    </li>
  );
}

export default function ThreeWays() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [photoNote, setPhotoNote] = useState(false);
  const [text, setText] = useState("");
  const [linkNote, setLinkNote] = useState(false);

  const sendPhoto = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setPhotoNote(true); return; }
    setPendingPhoto(file);
    navigate("/analyzer");
  };
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); sendPhoto(e.dataTransfer.files[0]); };
  const pick = () => { setPhotoNote(false); fileRef.current?.click(); };

  const ask = (e?: FormEvent) => {
    e?.preventDefault();
    const to = text.trim().length < 2 ? "/concierge" : composerTarget(text);
    if (!to) { setLinkNote(true); return; }
    navigate(to);
  };

  return (
    <section id="how-it-works" aria-labelledby="ways-h" className="scroll-mt-4" style={{ background: ED.caramel, color: "#FFFFFF" }}>
      <div className="max-w-[1900px] mx-auto px-5 lg:px-10 2xl:px-14 py-11 lg:py-16">
        <h2 id="ways-h" className="m-0 mb-6 lg:mb-8 text-[36px] lg:text-[52px] leading-[1.05] text-white" style={{ fontFamily: ED.serif, fontWeight: 400 }}>Three ways to get dressed</h2>
        <ul className="list-none m-0 p-0 grid gap-3.5 lg:gap-5 lg:grid-cols-[1fr_1fr_0.62fr]">
          <Way title="Got a photo?" text="We spot each piece and find similar ones in your size, at three prices. Plus links to look for it vintage.">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" data-testid="home-photo" onChange={(e) => { sendPhoto(e.target.files?.[0]); e.target.value = ""; }} />
            <button type="button" onClick={pick} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}
              className="w-full h-[116px] mb-3 border-2 border-dashed flex flex-col items-center justify-center gap-2 text-[15px] font-semibold"
              style={{ borderColor: over ? ED.ink : ED.muted, background: over ? "#FFFFFF" : ED.band, color: ED.ink }}>
              <Upload className="w-7 h-7" strokeWidth={1.7} aria-hidden="true" />
              <span className="lg:hidden">Screenshot or saved photo</span>
              <span className="hidden lg:inline">Drop a photo here</span>
            </button>
            {photoNote && <p role="alert" className="m-0 mb-3 text-[14px] font-semibold" style={{ color: ED.error }}>That isn't a photo. Try a JPG or PNG.</p>}
            <button type="button" onClick={pick} className={button} style={buttonStyle}>Upload a photo</button>
          </Way>
          <Way title="Got an idea?" text="Tell the Concierge. It builds a full look from real pieces, and you swap what you don't like.">
            <form onSubmit={ask}>
              <label htmlFor="home-composer" className="block mb-1.5 text-[14px] font-bold">What are you dressing for?</label>
              <textarea id="home-composer" value={text} maxLength={300} enterKeyHint="go" placeholder="A winter wedding, size 16, under $300"
                onChange={(e) => { setText(e.target.value); setLinkNote(false); }}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(); } }}
                aria-invalid={linkNote || undefined} aria-describedby={linkNote ? "home-composer-note" : undefined}
                className="block w-full h-[92px] mb-3 px-3.5 py-3 border rounded-none bg-white text-[16px] leading-snug resize-none placeholder:text-[#654C3A] focus:outline-none focus:ring-2"
                style={{ borderColor: linkNote ? ED.error : ED.muted, color: ED.ink }} />
              {linkNote && <p id="home-composer-note" role="alert" className="m-0 mb-3 text-[14px] font-semibold" style={{ color: ED.error }}>Links can't be matched. Save or screenshot the photo, then upload it.</p>}
              <button type="submit" className={button} style={buttonStyle}>Ask the Concierge</button>
            </form>
          </Way>
          <li className="flex flex-col justify-between border-2 p-5 sm:p-7" style={{ borderColor: "rgba(255,255,255,0.55)", color: "#FFFFFF" }}>
            <div>
              <h3 className="m-0 text-[24px] lg:text-[28px] leading-[1.08]" style={{ fontFamily: ED.serif, fontWeight: 400 }}>Just looking?</h3>
              <p className="mt-2 mb-5 text-[15px] leading-relaxed">Full outfits, a little vintage and a little new. Every shop, size and price listed.</p>
            </div>
            <Link to="/looks" className="min-h-[44px] inline-flex items-center gap-2 text-[16px] font-bold text-white underline underline-offset-4">Shop the looks <span aria-hidden="true">→</span></Link>
          </li>
        </ul>
        <SeeItWork />
        <p className="mt-5 mb-0 text-[15px]">Free to try. No account needed, unless you want to save your looks.</p>
      </div>
    </section>
  );
}
