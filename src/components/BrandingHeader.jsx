import React from "react";

export default function BrandingHeader() {
    return (
        <header className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 py-4 md:py-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 sm:gap-5">
                    {/* Placeholder for Yi Logo - user can replace with actual image later */}
                    <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-xl shrink-0 bg-blue-600 flex items-center justify-center text-white font-bold text-2xl shadow-inner">Yi</div>
                    <div>
                        <h1 className="text-sm sm:text-lg md:text-xl font-bold text-gray-900 leading-tight">
                            Yantrikaran Innovations Pvt. Ltd.
                        </h1>
                        <p className="text-[12px] sm:text-sm md:text-base font-semibold text-emerald-700 leading-tight mt-1">
                            AI-Enabled Land Allocation for Renewable Energy Projects
                        </p>
                        <p className="text-[10px] sm:text-xs text-gray-500 leading-tight mt-0.5">
                            NREDCAP — New & Renewable Energy Development Corporation of Andhra Pradesh
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 sm:gap-4">
                    {/* NREDCAP Emblem/Badge */}
                    <div className="hidden sm:flex flex-col items-center gap-1.5 border border-emerald-100 bg-emerald-50 p-2 rounded-lg pr-4 pl-4">
                        <div className="text-emerald-600 font-extrabold text-xl tracking-tight">NREDCAP</div>
                        <span className="text-[9px] text-emerald-700 font-bold uppercase tracking-widest">Andhra Pradesh</span>
                    </div>
                </div>
            </div>
        </header>
    );
}
