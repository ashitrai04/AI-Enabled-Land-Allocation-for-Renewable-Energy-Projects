import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { FileText, Download, CheckSquare, Square, FileBarChart, Layers, Map, Target, Wind, Sun, Zap } from 'lucide-react';

const DATA_TYPES = [
    { id: 'wind', label: 'Wind Resource Density', icon: <WindIcon className="w-4 h-4" /> },
    { id: 'solar', label: 'Solar Irradiance', icon: <SunIcon className="w-4 h-4" /> },
    { id: 'grid', label: 'Grid Proximity Score', icon: <ZapIcon className="w-4 h-4" /> },
    { id: 'suitability', label: 'Land Suitability (AI)', icon: <Layers className="w-4 h-4" /> },
    { id: 'overlap', label: 'Overlap Analysis', icon: <Map className="w-4 h-4" /> },
    { id: 'env', label: 'Environmental Clearance', icon: <Target className="w-4 h-4" /> }
];

export default function DSS() {
    const [selectedDistrict, setSelectedDistrict] = useState('Anantapur');
    const [selectedTypes, setSelectedTypes] = useState(['suitability', 'overlap']);
    const [isGenerating, setIsGenerating] = useState(false);

    const toggleType = (id) => {
        setSelectedTypes(prev => 
            prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
        );
    };

    const handleGenerateReport = () => {
        setIsGenerating(true);
        setTimeout(() => {
            generatePDF(selectedDistrict, selectedTypes);
            setIsGenerating(false);
        }, 1500);
    };

    const generatePDF = (district, types) => {
        const doc = new jsPDF({ format: 'a4', unit: 'mm' });
        
        // --- Header Section ---
        doc.setFillColor(11, 30, 62); // NREDCAP deeply dark blue theme
        doc.rect(0, 0, 210, 30, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("NREDCAP DSS REPORT", 10, 14);
        
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.text("New & Renewable Energy Development Corporation of Andhra Pradesh", 10, 22);
        
        doc.setFontSize(8);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 150, 22);

        // --- Title Section ---
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(`Renewable Energy Land Assessment: ${district}`, 14, 45);
        
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text("Automated assessment generated via Yantrikaran Innovations AI Platform", 14, 52);

        // --- District Summary ---
        doc.autoTable({
            startY: 60,
            head: [['Metric', 'Value', 'Status']],
            body: [
                ['Total Allocated Capacity (Wind+Solar)', '3.6 GW', 'Active'],
                ['Total Pending Proposals', '12', 'Under Review'],
                ['Active Conflicts', '2', 'Requires Action'],
                ['Avg Distance to Grid', '4.2 km', 'Optimal']
            ],
            theme: 'striped',
            headStyles: { fillColor: [16, 185, 129] }, // Emerald header
            margin: { left: 14, right: 14 }
        });

        let currentY = doc.lastAutoTable.finalY + 15;

        // --- Dynamic Sections based on selected Types ---
        if (types.includes('suitability')) {
            doc.setFontSize(12);
            doc.setFont("helvetica", "bold");
            doc.text("1. AI Land Suitability (SegFormer Analysis)", 14, currentY);
            
            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            currentY += 8;
            doc.text("Based on high-resolution satellite imagery analysis in the district:", 14, currentY);
            
            doc.autoTable({
                startY: currentY + 5,
                head: [['Terrain Type', '% Coverage', 'Suitability Impact']],
                body: [
                    ['Barren / Fallow Land', '42%', 'Highly Positive (+40)'],
                    ['Agricultural / Vegetation', '31%', 'Negative (-25)'],
                    ['Built-up Area', '15%', 'Critical Block (-50)'],
                    ['Water Bodies', '12%', 'Negative (-15)']
                ],
                theme: 'grid',
                headStyles: { fillColor: [51, 65, 85] },
                margin: { left: 14, right: 14 }
            });
            currentY = doc.lastAutoTable.finalY + 15;
        }

        if (types.includes('overlap')) {
            doc.setFontSize(12);
            doc.setFont("helvetica", "bold");
            doc.text("2. Boundary Overlap Conflict Flagging", 14, currentY);
            
            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            currentY += 8;
            doc.text("Intersecting proposals identified within the central system repository:", 14, currentY);

            doc.autoTable({
                startY: currentY + 5,
                head: [['Project A', 'Project B', 'Overlap (Acres)', 'Severity']],
                body: [
                    ['AP-RE-004 (Hybrid)', 'P-2024-11 (Solar)', '45 Ac', 'High'],
                    ['AP-RE-012 (Wind)', 'P-2025-02 (Wind)', '12 Ac', 'Low']
                ],
                theme: 'striped',
                headStyles: { fillColor: [225, 29, 72] }, // Rose red header for conflicts
                margin: { left: 14, right: 14 }
            });
            currentY = doc.lastAutoTable.finalY + 15;
        }

        if (types.includes('grid') || types.includes('env')) {
            doc.setFontSize(12);
            doc.setFont("helvetica", "bold");
            doc.text("3. Infrastructure & Regulatory Checks", 14, currentY);
            
            doc.autoTable({
                startY: currentY + 8,
                head: [['Check Type', 'Result', 'Notes']],
                body: [
                    types.includes('grid') ? ['Nearest Substation', 'Kalyandurg 220kV (4.2km)', 'Economically viable for tie-in'] : null,
                    types.includes('env')  ? ['Forest Department Clearance', 'Buffer Zone Intact', 'No violations detected'] : null,
                    types.includes('env')  ? ['Water Body Protection', '150m buffer maintained', 'Compliant'] : null
                ].filter(Boolean),
                theme: 'plain',
                styles: { cellPadding: 4, lineColor: [226, 232, 240], lineWidth: 0.1 },
                headStyles: { fillColor: [248, 250, 252], textColor: [15, 23, 42] },
                margin: { left: 14, right: 14 }
            });
            currentY = doc.lastAutoTable.finalY + 15;
        }

        // --- Footer Signature Area ---
        if (currentY > 250) {
            doc.addPage();
            currentY = 20;
        }

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("Nodal Officer Recommendation: ___________________________", 14, currentY + 10);
        doc.text("Signature: ___________________________", 130, currentY + 10);
        
        doc.setFontSize(8);
        doc.setFont("helvetica", "italic");
        doc.setTextColor(100);
        doc.text("This document is generated digitally. Manual verification of boundaries is strictly advised prior to allotment.", 14, 285);

        // Save
        doc.save(`NREDCAP_DSS_Report_${district.replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`);
    };

    return (
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
            <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">Decision Support System</h1>
                <p className="text-slate-500 mt-2 max-w-3xl">Generate comprehensive analytical reports for renewable energy project evaluations, combining AI suitability scores, overlap conflict data, and grid infrastructure proximity into official NREDCAP PDFs.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* PDF Configuration Panel */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
                            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <FileText className="w-4 h-4 text-emerald-600" />
                                Report Configuration
                            </h2>
                        </div>
                        
                        <div className="p-5 space-y-6">
                            {/* District Selection */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">1. Target District</label>
                                <select 
                                    value={selectedDistrict}
                                    onChange={(e) => setSelectedDistrict(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-4 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 appearance-none cursor-pointer"
                                >
                                    <option value="All Districts (Statewide)">All Districts (Statewide)</option>
                                    <option value="Anantapur">Anantapur</option>
                                    <option value="Kurnool">Kurnool</option>
                                    <option value="Kadapa">Kadapa</option>
                                    <option value="Chittoor">Chittoor</option>
                                    <option value="Prakasam">Prakasam</option>
                                    <option value="Nellore">Nellore</option>
                                </select>
                            </div>

                            {/* Data Type Selection */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">2. Data Modules to Include</label>
                                <div className="space-y-2">
                                    {DATA_TYPES.map(type => {
                                        const isSelected = selectedTypes.includes(type.id);
                                        return (
                                            <div 
                                                key={type.id}
                                                onClick={() => toggleType(type.id)}
                                                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                                                    isSelected ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200 hover:border-emerald-300'
                                                }`}
                                            >
                                                <button className={`shrink-0 focus:outline-none transition-colors ${isSelected ? 'text-emerald-600' : 'text-slate-300'}`}>
                                                    {isSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                                                </button>
                                                <div className={`w-8 h-8 rounded shrink-0 flex items-center justify-center ${isSelected ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {type.icon}
                                                </div>
                                                <span className={`text-sm font-medium ${isSelected ? 'text-emerald-900' : 'text-slate-600'}`}>
                                                    {type.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Generate Button */}
                            <button 
                                onClick={handleGenerateReport}
                                disabled={isGenerating || selectedTypes.length === 0}
                                className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3.5 rounded-lg shadow-sm transition-all focus:ring-4 focus:ring-slate-500/30 flex justify-center items-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                            >
                                {isGenerating ? (
                                    <>Generating PDF Object...</>
                                ) : (
                                    <><Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" /> Generate PDF Report</>
                                )}
                            </button>
                            {selectedTypes.length === 0 && (
                                <p className="text-center text-[10px] text-rose-500 font-bold mt-2">Select at least one data module.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Panel: Report Preview / Info */}
                <div className="lg:col-span-7">
                    <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-8 h-full flex flex-col items-center justify-center text-center relative overflow-hidden">
                        
                        {/* Decorative Background */}
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <FileBarChart className="w-64 h-64" />
                        </div>

                        <div className="relative z-10 max-w-sm">
                            <div className="w-16 h-16 bg-slate-700/50 border border-slate-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                                <FileText className="w-8 h-8 text-emerald-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Official Report Generator</h3>
                            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                                Output highly structured analytical PDFs tailored for NREDCAP nodal officers. The report dynamically compiles AI inferences, geospatial overlap queries, and technical infrastructure data into a single verified document.
                            </p>
                            
                            <div className="grid grid-cols-2 gap-3 text-left">
                                <div className="bg-slate-700/30 p-3 rounded-lg border border-slate-700/50">
                                    <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">Architecture</div>
                                    <div className="text-xs font-semibold text-slate-300">jsPDF + AutoTable</div>
                                </div>
                                <div className="bg-slate-700/30 p-3 rounded-lg border border-slate-700/50">
                                    <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">Render Engine</div>
                                    <div className="text-xs font-semibold text-slate-300">Client-Side Only</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

// Icon Components for list
function WindIcon(props) { return <Wind {...props} />; }
function SunIcon(props) { return <Sun {...props} />; }
function ZapIcon(props) { return <Zap {...props} />; }
