import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const NAV_ITEMS = [
    { path: "/", label: "Home" },
    { path: "/mapping", label: "GIS Mapping" },
    { path: "/upload", label: "Upload & Analysis" },
    { path: "/allotments", label: "Allotments" },
    { path: "/dss", label: "Decision Support" },
];

export default function Navbar() {
    const [open, setOpen] = useState(false);
    const location = useLocation();

    const isActive = (path) => {
        if (path === "/") return location.pathname === "/";
        return location.pathname.startsWith(path);
    };

    const navItemClass = (path) =>
        `px-4 py-2.5 text-sm font-medium transition-all rounded-md ${
            isActive(path) 
                ? "bg-white/20 text-white shadow-sm" 
                : "text-emerald-50 hover:bg-white/10 hover:text-white"
        }`;

    return (
        <nav className="bg-emerald-700 text-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex items-center justify-between h-14">
                    {/* Mobile menu button */}
                    <button
                        className="sm:hidden p-2 -ml-2 text-emerald-100 hover:text-white hover:bg-emerald-600 rounded-md transition-colors"
                        aria-label="Toggle menu"
                        onClick={() => setOpen((v) => !v)}
                    >
                        <span className="block w-6 h-0.5 bg-current mb-1.5 transition-all"></span>
                        <span className="block w-6 h-0.5 bg-current mb-1.5 transition-all"></span>
                        <span className="block w-6 h-0.5 bg-current transition-all"></span>
                    </button>

                    {/* Desktop Menu */}
                    <ul className="hidden sm:flex items-center gap-2">
                        {NAV_ITEMS.map((item) => (
                            <li key={item.path}>
                                <Link to={item.path} className={navItemClass(item.path)}>
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    
                    {/* Right side tools */}
                    <div className="hidden md:flex items-center gap-3">
                        <span className="text-xs bg-emerald-800 px-3 py-1.5 rounded-full border border-emerald-600/50 text-emerald-100 font-medium">
                            <span className="inline-block w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                            System Online
                        </span>
                    </div>
                </div>

                {/* Mobile Menu Dropdown */}
                {open && (
                    <div className="sm:hidden pb-4 pt-2 border-t border-emerald-600/50 mt-1 animate-in slide-in-from-top-2">
                        <ul className="flex flex-col gap-1">
                            {NAV_ITEMS.map((item) => (
                                <li key={item.path}>
                                    <Link
                                        to={item.path}
                                        className={`block px-4 py-3 rounded-md text-base ${
                                            isActive(item.path) 
                                                ? "bg-emerald-800 font-semibold text-white" 
                                                : "text-emerald-100 hover:bg-emerald-600"
                                        }`}
                                        onClick={() => setOpen(false)}
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </nav>
    );
}
