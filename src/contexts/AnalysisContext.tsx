import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { FromLook } from "@/lib/fromLook";

export interface ProductMatch {
  id: string;
  name: string;
  brand: string;
  price: string;
  retailer: string;
  searchQuery: string;
  available: boolean;
  sizeNote?: string;
  aestheticScore?: number;
}

export interface DetectedItem {
  id: string;
  category: string;
  description: string;
  color: string;
  style: string;
  estimatedPrice: string;
  searchQuery: string;
  /** Optional sizing advice from the analyzer. Product matches are sourced live, not from the analyzer. */
  sizeNote?: string;
}

export interface StyleDNA {
  primary_aesthetic: string;
  secondary_aesthetics: string[];
  mood: string[];
  fit_philosophy: string;
  price_positioning: "budget" | "accessible" | "elevated" | "luxury";
  brand_matches: string[];
  anti_brands: string[];
}

export interface AestheticResult {
  name: string;
  role: "primary" | "secondary";
  weight: number;
  evidence: string[];
}

export interface ImagePayload {
  imageBase64?: string;
  mimeType?: string;
}

interface AnalysisState {
  items: DetectedItem[] | null;
  imageUrl: string | null;
  analysisId: string | null;
  imagePayload: ImagePayload | null;
  styleDNA: StyleDNA | null;
  overallDescription: string | null;
  aesthetics: AestheticResult[];
  aestheticSummary: string;
  /** Set by Make It Mine: the look whose pieces start the results screen. Any new analysis clears it. */
  fromLook?: FromLook | null;
}

/** "mixed" and the Pre-loved tab ("vintage") use real secondhand pieces; the previous design never uses "mixed". */
export type LookTier = "budget" | "midRange" | "vintage" | "mixed";
/** Sizes picked on the Analyzer's review step, per kind of piece. null = not picked (falls back to `size`). */
export interface PieceSizes { tops: string | null; bottoms: string | null; shoes: string | null }
/** size: the general clothing size. sizes: per-kind sizes from the review step. skip: piece ids unticked on the
 *  review step; they're still matched but start removed on Your look so they can be added back. */
export interface LookPrefs { size: string | null; tier: LookTier; sizes?: PieceSizes; skip?: string[] }

interface AnalysisContextType extends AnalysisState {
  lookPrefs: LookPrefs;
  setLookPrefs: (prefs: LookPrefs) => void;
  setAnalysis: (
    items: DetectedItem[],
    imageUrl: string | null,
    imagePayload?: ImagePayload | null,
    styleDNA?: StyleDNA | null,
    overallDescription?: string | null,
    aesthetics?: AestheticResult[] | null,
    aestheticSummary?: string | null
  ) => void;
  clearAnalysis: () => void;
  /** Make It Mine: start the results screen from a look's pieces and picture, with no AI call. */
  startFromLook: (items: DetectedItem[], imageUrl: string, fromLook: FromLook) => void;
}

const AnalysisContext = createContext<AnalysisContextType | null>(null);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AnalysisState>({
    items: null,
    imageUrl: null,
    analysisId: null,
    imagePayload: null,
    styleDNA: null,
    overallDescription: null,
    aesthetics: [],
    aestheticSummary: "",
  });

  const [lookPrefs, setLookPrefs] = useState<LookPrefs>({ size: null, tier: "midRange" });

  const setAnalysis = useCallback((
    items: DetectedItem[],
    imageUrl: string | null,
    imagePayload?: ImagePayload | null,
    styleDNA?: StyleDNA | null,
    overallDescription?: string | null,
    aesthetics?: AestheticResult[] | null,
    aestheticSummary?: string | null
  ) => {
    const analysisId = Date.now().toString(36);
    setState({
      items,
      imageUrl,
      analysisId,
      imagePayload: imagePayload ?? null,
      styleDNA: styleDNA ?? null,
      overallDescription: overallDescription ?? null,
      aesthetics: Array.isArray(aesthetics) ? aesthetics : [],
      aestheticSummary: typeof aestheticSummary === "string" ? aestheticSummary : "",
    });
  }, []);

  const startFromLook = useCallback((items: DetectedItem[], imageUrl: string, fromLook: FromLook) => {
    setState({ items, imageUrl, analysisId: Date.now().toString(36), imagePayload: null, styleDNA: null, overallDescription: null, aesthetics: [], aestheticSummary: "", fromLook });
  }, []);

  const clearAnalysis = useCallback(() => {
    setState({
      items: null,
      imageUrl: null,
      analysisId: null,
      imagePayload: null,
      styleDNA: null,
      overallDescription: null,
      aesthetics: [],
    aestheticSummary: "",
    });
  }, []);

  return (
    <AnalysisContext.Provider value={{ ...state, lookPrefs, setLookPrefs, setAnalysis, clearAnalysis, startFromLook }}>
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis() {
  const ctx = useContext(AnalysisContext);
  if (!ctx) throw new Error("useAnalysis must be used within AnalysisProvider");
  return ctx;
}