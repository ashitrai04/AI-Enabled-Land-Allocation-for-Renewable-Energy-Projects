import React from "react";

export default function Footer() {
    return (
        <footer className="bg-white border-t border-gray-200 mt-auto">
            <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-inner">Yi</div>
                            <div>
                                <h3 className="text-sm font-bold text-gray-900">Yantrikaran Innovations</h3>
                                <p className="text-xs text-emerald-700 font-semibold mt-0.5">Renewable Energy AI Solutions</p>
                            </div>
                        </div>
                        <p className="text-sm text-gray-500 leading-relaxed max-w-md">
                            Providing advanced geospatial artificial intelligence specifically 
                            tailored for the New & Renewable Energy Development Corporation of Andhra Pradesh.
                            Ensuring streamlined, conflict-free, and data-driven project allocations.
                        </p>
                    </div>
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4">Platform</h4>
                        <ul className="space-y-3">
                            <li><a href="#" className="text-sm text-gray-500 hover:text-emerald-600 transition-colors">Dashboard</a></li>
                            <li><a href="/mapping" className="text-sm text-gray-500 hover:text-emerald-600 transition-colors">GIS Mapping</a></li>
                            <li><a href="/upload" className="text-sm text-gray-500 hover:text-emerald-600 transition-colors">AI Analysis</a></li>
                            <li><a href="/allotments" className="text-sm text-gray-500 hover:text-emerald-600 transition-colors">Allotments</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4">Support</h4>
                        <ul className="space-y-3">
                            <li><a href="#" className="text-sm text-gray-500 hover:text-emerald-600 transition-colors">Documentation</a></li>
                            <li><a href="#" className="text-sm text-gray-500 hover:text-emerald-600 transition-colors">Clearance Guidelines</a></li>
                            <li><a href="#" className="text-sm text-gray-500 hover:text-emerald-600 transition-colors">Contact NREDCAP</a></li>
                            <li><a href="#" className="text-sm text-gray-500 hover:text-emerald-600 transition-colors">Technical Support</a></li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-gray-100 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <p className="text-xs text-gray-400">
                        &copy; {new Date().getFullYear()} Yantrikaran Innovations Pvt. Ltd. All rights reserved.
                    </p>
                    <div className="flex gap-4">
                        <a href="#" className="text-xs text-gray-400 hover:text-gray-600">Privacy Policy</a>
                        <a href="#" className="text-xs text-gray-400 hover:text-gray-600">Terms of Service</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
