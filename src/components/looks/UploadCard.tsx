// The last card in Home's New looks row: shopping leads back into the photo match. No AI call here; the Analyzer asks first.
import { Link } from "react-router-dom";
import { Upload } from "lucide-react";
import { ED } from "@/components/home/v2/editorial";

export default function UploadCard() {
  return (
    <Link to="/analyzer" className="group block no-underline" style={{ color: ED.ink }}>
      <div className="aspect-[3/4] border-2 border-dashed flex flex-col items-center justify-center gap-4 px-6 text-center" style={{ borderColor: ED.ink, background: ED.band }}>
        <Upload className="w-9 h-9" strokeWidth={1.6} aria-hidden="true" />
        <p className="m-0 text-[28px] lg:text-[32px] leading-[1.08]" style={{ fontFamily: ED.serif, fontWeight: 400 }}>Your outfit here</p>
        <p className="m-0 text-[15px] leading-relaxed" style={{ color: ED.body }}>Seen a look you love? Show us and we'll find it in your size.</p>
        <span className="min-h-[48px] px-6 inline-flex items-center justify-center text-[15px] font-bold text-white" style={{ background: ED.fill }}>Upload a photo</span>
      </div>
      <h3 className="mt-3 mb-0 text-[22px] lg:text-[26px] leading-tight group-hover:underline underline-offset-4" style={{ fontFamily: ED.serif, fontWeight: 400 }}>Upload yours</h3>
      <p className="mt-1 mb-0 text-[14px]">Free to try, no account needed</p>
    </Link>
  );
}
