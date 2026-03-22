import React, { useState } from 'react';
import { Search, Filter, Download, ChevronLeft, ChevronRight, Wind, Sun, Zap, AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';

// Mock Data for Allotments
const mockAllotments = [
    { id: "AP-RE-2026-001", date: "2026-03-15", developer: "GreenCorp Energy Ltd", type: "Solar", capacity: 50, district: "Anantapur", area: 250, status: "Allotted" },
    { id: "AP-RE-2026-002", date: "2026-03-12", developer: "AeroDynamics AP", type: "Wind", capacity: 120, district: "Kurnool", area: 600, status: "AI Analysis" },
    { id: "AP-RE-2026-003", date: "2026-03-08", developer: "Solaris Power Pvt", type: "Solar", capacity: 25, district: "Kadapa", area: 120, status: "Under Review" },
    { id: "AP-RE-2026-004", date: "2026-03-05", developer: "EcoVentures Hybrid", type: "Hybrid", capacity: 200, district: "Prakasam", area: 1000, status: "Conflict Flagged" },
    { id: "AP-RE-2026-005", date: "2026-03-01", developer: "SunRay Renewables", type: "Solar", capacity: 15, district: "Chittoor", area: 75, status: "Allotted" },
    { id: "AP-RE-2026-006", date: "2026-02-28", developer: "Vayu Networks", type: "Wind", capacity: 80, district: "Nellore", area: 400, status: "Rejected" },
    { id: "AP-RE-2026-007", date: "2026-02-20", developer: "AP GenCo (Renewables)", type: "Solar", capacity: 500, district: "Anantapur", area: 2500, status: "Submitted" },
    { id: "AP-RE-2026-008", date: "2026-02-15", developer: "CleanGrid Partners", type: "Hybrid", capacity: 150, district: "Kurnool", area: 800, status: "AI Analysis" },
];

const STATUS_COLORS = {
    "Submitted": "bg-slate-100 text-slate-700 border-slate-200",
    "Under Review": "bg-purple-100 text-purple-700 border-purple-200",
    "AI Analysis": "bg-blue-100 text-blue-700 border-blue-200",
    "Conflict Flagged": "bg-rose-100 text-rose-700 border-rose-200",
    "Allotted": "bg-emerald-100 text-emerald-700 border-emerald-200",
    "Rejected": "bg-gray-100 text-gray-500 border-gray-200"
};

const PIPELINE_STEPS = ["Submitted", "Under Review", "AI Analysis", "Decision"];

export default function Allotments() {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    // Filter Logic
    const filteredData = mockAllotments.filter(item => {
        const matchesSearch = item.developer.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              item.district.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'All' || item.type === filterType;
        const matchesStatus = filterStatus === 'All' || item.status === filterStatus;
        return matchesSearch && matchesType && matchesStatus;
    });

    // Pagination Logic
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    // Export Logic
    const handleExportCSV = () => {
        const headers = ["Project ID", "Application Date", "Developer", "Project Type", "Capacity (MW)", "District", "Area (Acres)", "Status"];
        const csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n"
            + filteredData.map(row => `${row.id},${row.date},"${row.developer}",${row.type},${row.capacity},${row.district},${row.area},${row.status}`).join("\n");
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `NREDCAP_Allotments_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getTypeIcon = (type) => {
        switch(type) {
            case 'Solar': return <Sun className="w-3.5 h-3.5 text-amber-500" />;
            case 'Wind': return <Wind className="w-3.5 h-3.5 text-sky-500" />;
            case 'Hybrid': return <Zap className="w-3.5 h-3.5 text-emerald-500" />;
            default: return null;
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">Allotment Tracking</h1>
                    <p className="text-slate-500 mt-1 max-w-2xl text-sm">Monitor tracking pipelines for all renewable energy land applications across Andhra Pradesh.</p>
                </div>
                <button 
                    onClick={handleExportCSV}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200 transition-colors text-sm shadow-sm"
                >
                    <Download className="w-4 h-4" /> Export CSV
                </button>
            </div>

            {/* Quick Pipeline Summary */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Application Pipeline Status (Past 30 Days)</h3>
                <div className="flex items-center justify-between relative">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 rounded-full z-0"></div>
                    <PipelineNode title="Submitted" count={12} bg="bg-slate-100" text="text-slate-600" active={true} />
                    <PipelineNode title="Under Review" count={8} bg="bg-purple-100" text="text-purple-700" active={true} />
                    <PipelineNode title="AI Analysis" count={5} bg="bg-blue-100" text="text-blue-700" active={true} />
                    <PipelineNode title="Decisions Made" count={14} bg="bg-emerald-100" text="text-emerald-700" border="border border-emerald-300" active={true} last={true} />
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
                {/* Controls Bar */}
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-50/50 rounded-t-xl">
                    <div className="relative w-full sm:w-96">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input 
                            type="text" 
                            placeholder="Search developer, ID, or district..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white"
                        />
                    </div>
                    
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="flex items-center gap-2">
                            <Filter className="w-4 h-4 text-slate-400" />
                            <select 
                                value={filterType} 
                                onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}
                                className="border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-emerald-500 bg-white text-slate-700 font-medium cursor-pointer"
                            >
                                <option value="All">All Types</option>
                                <option value="Solar">☀️ Solar</option>
                                <option value="Wind">🌬️ Wind</option>
                                <option value="Hybrid">⚡ Hybrid</option>
                            </select>
                            <select 
                                value={filterStatus} 
                                onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
                                className="border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-emerald-500 bg-white text-slate-700 font-medium cursor-pointer"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Submitted">Submitted</option>
                                <option value="Under Review">Under Review</option>
                                <option value="AI Analysis">AI Analysis</option>
                                <option value="Conflict Flagged">Conflict Flagged</option>
                                <option value="Allotted">Allotted</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Table Area */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white">
                                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">Project ID & Date</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">Developer</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">Type & Specs</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">Location</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">Status</th>
                                <th className="px-5 py-3 border-b border-slate-100"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedData.length > 0 ? paginatedData.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50 border-b border-slate-50 transition-colors group">
                                    <td className="px-5 py-4">
                                        <div className="text-xs font-bold text-slate-800 font-mono tracking-tight">{item.id}</div>
                                        <div className="text-[10px] text-slate-500 font-medium mt-0.5">{item.date}</div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="text-sm font-bold text-slate-800">{item.developer}</div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-1.5 mb-1">
                                            {getTypeIcon(item.type)}
                                            <span className="text-xs font-bold text-slate-700">{item.type}</span>
                                        </div>
                                        <div className="text-[10px] text-slate-500 font-medium">
                                            {item.capacity} MW • {item.area} Ac
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200">
                                            {item.district}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide border ${STATUS_COLORS[item.status]}`}>
                                            {item.status === 'Conflict Flagged' && <AlertTriangle className="w-3 h-3 mr-1" />}
                                            {item.status === 'Allotted' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-right">
                                        <button className="text-emerald-600 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded text-xs font-bold transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100">
                                            View Details
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="px-5 py-16 text-center text-slate-500">
                                        <div className="flex flex-col items-center justify-center">
                                            <Search className="w-8 h-8 text-slate-300 mb-2" />
                                            <p className="text-sm font-medium">No allotments found matching your criteria</p>
                                            <button onClick={() => { setSearchTerm(''); setFilterType('All'); setFilterStatus('All'); }} className="text-emerald-600 text-xs font-bold mt-2 hover:underline">Clear Filters</button>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-b-xl">
                        <p className="text-xs text-slate-500 font-medium">
                            Showing <span className="font-bold text-slate-700">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-bold text-slate-700">{Math.min(currentPage * itemsPerPage, filteredData.length)}</span> of <span className="font-bold text-slate-700">{filteredData.length}</span> entries
                        </p>
                        <div className="flex gap-1.5">
                            <button 
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
                                disabled={currentPage === 1}
                                className="w-8 h-8 flex items-center justify-center border border-slate-200 bg-white text-slate-600 rounded-md hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button 
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
                                disabled={currentPage === totalPages}
                                className="w-8 h-8 flex items-center justify-center border border-slate-200 bg-white text-slate-600 rounded-md hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function PipelineNode({ title, count, bg, text, border = "border-2 border-white", active = false, last = false }) {
    return (
        <div className={`relative z-10 flex flex-col items-center flex-1 ${!active && 'opacity-50 grayscale'}`}>
            <div className={`w-10 h-10 ${bg} ${text} ${border} rounded-full flex items-center justify-center shadow-sm font-extrabold text-sm mb-2 relative`}>
                {count}
                {!last && <div className="absolute -right-5 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4 bg-white z-20"><ArrowRight className="w-4 h-4" /></div>}
            </div>
            <div className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">{title}</div>
        </div>
    );
}
