import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AnalysisProvider } from "@/contexts/AnalysisContext";
import AuthSync from "@/components/auth/AuthSync";
import Index from "./pages/Index";
import Profile from "./pages/Profile";
import Analyzer from "./pages/Analyzer";
import Results from "./pages/Results";
import NotFound from "./pages/NotFound";
import Concierge from "./pages/Concierge";
import Aesthetics from "./pages/Aesthetics";
import Journal from "./pages/Journal";
import JournalArticle from "./pages/JournalArticle";
import { entries } from "./content/journal";
import Looks from "./pages/Looks";
import Gifts from "./pages/Gifts";
import LookPage from "./pages/LookPage";
import { looks } from "./content/looks";
import { lookPath } from "./content/looks/types";
import { About, Privacy, Terms } from "./pages/InfoPages";
import ScrollToHash from "./components/v2/ScrollToHash";
import PageMeta from "./components/PageMeta";
import { HelmetProvider } from "react-helmet-async";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <PageMeta />
        <ScrollToHash />
        <AnalysisProvider>
          <AuthSync />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/analyzer" element={<Analyzer />} />
            <Route path="/results" element={<Results />} />
            <Route path="/results/:analysisId" element={<Results />} />
            <Route path="/concierge" element={<Concierge />} />
            <Route path="/aesthetics" element={<Aesthetics />} />
            <Route path="/journal" element={<Journal />} />
            {entries.map((e) => <Route key={e.article.slug} path={e.article.path} element={<JournalArticle key={e.article.slug} entry={e} />} />)}
            <Route path="/looks" element={<Looks />} />
            <Route path="/gifts" element={<Gifts />} />
            {looks.map((l) => <Route key={l.slug} path={lookPath(l)} element={<LookPage key={l.slug} look={l} />} />)}
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnalysisProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </HelmetProvider>
);

export default App;
