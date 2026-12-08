import { Link } from "react-router-dom";
import { ED } from "@/components/home/v2/editorial";

/** Bottom of every Looks page: the way into the photo match. */
export default function PhotoCta() {
  return (
    <section aria-labelledby="photo-cta" className="mt-16 lg:mt-20" style={{ background: ED.band }}>
      <div className="max-w-[1200px] mx-auto px-5 lg:px-8 py-10 lg:py-12 flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2 id="photo-cta" className="m-0 text-[30px] lg:text-[38px] leading-tight" style={{ fontFamily: ED.serif, fontWeight: 400 }}>Got an outfit of your own in mind?</h2>
          <p className="mt-2 mb-0 text-[16px]" style={{ color: ED.body }}>Upload a photo and we'll find similar pieces in your size.</p>
        </div>
        <Link to="/analyzer" className="min-h-[52px] inline-flex items-center px-7 text-[15px] font-semibold" style={{ background: ED.fill, color: "#FFFFFF" }}>Upload a photo</Link>
      </div>
    </section>
  );
}
