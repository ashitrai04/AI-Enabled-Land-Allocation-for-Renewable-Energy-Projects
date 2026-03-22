import React from "react";
import { Routes, Route } from "react-router-dom";
import TopStrip from "./components/TopStrip";
import BrandingHeader from "./components/BrandingHeader";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Mapping from "./pages/Mapping";
import Upload from "./pages/Upload";
import Allotments from "./pages/Allotments";
import DSS from "./pages/DSS";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50 relative selection:bg-emerald-200 selection:text-emerald-900">
      
      {/* ── Fixed Headers ── */}
      <div className="sticky top-0 z-50 w-full shadow-sm bg-white">
        <TopStrip />
        <BrandingHeader />
        <Navbar />
      </div>

      {/* ── Disclaimer Marquee ── */}
      <div className="bg-amber-100 text-amber-900 text-[11px] py-1.5 font-medium border-b border-amber-200 overflow-hidden relative shadow-inner z-40">
        <div className="app-home-marquee">
          <span className="mr-8">
            • ⚠️ CONFIDENTIAL SYSTEM: For NREDCAP authorized personnel only. Ensure all data uploaded complies with Andhra Pradesh data security guidelines.
          </span>
          <span className="mr-8">
            • 📡 ALLOTMENT PIPELINE: Land suitability scores and overlap detections are AI-assisted estimates and require manual verification before final approval.
          </span>
          <span>
            • 📝 REPORTING: DSS reports generated here are official drafts. Verification against ground truth is mandatory.
          </span>
        </div>
      </div>

      {/* ── Main Content Area ── */}
      <main className="flex-1 w-full bg-slate-50 relative">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/mapping" element={<Mapping />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/allotments" element={<Allotments />} />
          <Route path="/dss" element={<DSS />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <h2 className="text-3xl font-bold text-slate-800 mb-2">404 - Page Not Found</h2>
      <p className="text-slate-500 max-w-md">
        The page you are looking for doesn't exist or has been moved.
      </p>
    </div>
  );
}
