import React from "react";

export default function TopStrip() {
    return (
        <div className="w-full bg-slate-900 text-[11px] sm:text-xs text-slate-300">
            <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-8">
                <div className="truncate font-medium tracking-wide">
                    YANTRIKARAN INNOVATIONS PVT. LTD. | NREDCAP — NEW & RENEWABLE ENERGY DEV. CORP. OF AP
                </div>
                <nav aria-label="Utility" className="hidden sm:flex items-center gap-4 text-slate-400">
                    <a href="#main" className="hover:text-white transition-colors">Skip to Main</a>
                    <a href="#" className="hover:text-white transition-colors">Screen Reader Access</a>
                    <button title="Contrast" className="w-6 h-6 grid place-items-center rounded-full bg-slate-800 text-white border border-slate-700 hover:bg-slate-700" aria-label="High contrast">A</button>
                    <button title="Font size" className="w-6 h-6 grid place-items-center rounded-full border border-slate-600 hover:bg-slate-800" aria-label="Font size">A+</button>
                    <a href="#" className="hover:text-white transition-colors">తెలుగు</a>
                </nav>
            </div>
        </div>
    );
}
