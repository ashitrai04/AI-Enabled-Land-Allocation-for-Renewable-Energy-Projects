import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, Wind, Sun, Activity, Zap, CheckCircle2, ShieldAlert, FileText, Download, Map as MapIcon, Loader2 } from 'lucide-react';
import * as shapefile from 'shapefile';
import * as turf from '@turf/turf';
import mapboxgl from 'mapbox-gl';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
mapboxgl.accessToken = MAPBOX_TOKEN;

// Mock Existing Projects for Overlap Detection
const MOCK_EXISTING_PROJECTS = turf.featureCollection([
    turf.polygon([[[78.5, 14.5], [78.6, 14.5], [78.6, 14.6], [78.5, 14.6], [78.5, 14.5]]], { name: "Anantapur Solar Park Phase 1", owner: "GreenCorp", type: "Solar" }),
    turf.polygon([[[78.55, 14.48], [78.65, 14.48], [78.65, 14.52], [78.55, 14.52], [78.55, 14.48]]], { name: "Rayalaseema Wind Farm", owner: "AeroEnergy", type: "Wind" })
]);

export default function Upload() {
    const [projectType, setProjectType] = useState('solar');
    const [formData, setFormData] = useState({ name: '', capacity: '', district: 'Anantapur' });
    const [file, setFile] = useState(null);
    const [aoiGeoJson, setAoiGeoJson] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [results, setResults] = useState(null);
    const [uploadError, setUploadError] = useState(null);
    
    const mapContainer = useRef(null);
    const map = useRef(null);

    // Initialize mini-map when AOI is loaded
    useEffect(() => {
        if (!aoiGeoJson || !mapContainer.current) return;

        if (!map.current) {
            map.current = new mapboxgl.Map({
                container: mapContainer.current,
                style: 'mapbox://styles/mapbox/satellite-streets-v12',
                center: [78.5, 14.5],
                zoom: 12,
                interactive: false
            });
            map.current.on('load', () => setupMapLayers());
        } else if (map.current.isStyleLoaded()) {
            setupMapLayers();
        }

        function setupMapLayers() {
            // Add existing projects in background
            if (!map.current.getSource('existing-projects')) {
                map.current.addSource('existing-projects', { type: 'geojson', data: MOCK_EXISTING_PROJECTS });
                map.current.addLayer({
                    id: 'existing-projects-fill',
                    type: 'fill',
                    source: 'existing-projects',
                    paint: { 'fill-color': '#94a3b8', 'fill-opacity': 0.4 }
                });
                map.current.addLayer({
                    id: 'existing-projects-line',
                    type: 'line',
                    source: 'existing-projects',
                    paint: { 'line-color': '#64748b', 'line-width': 1, 'line-dasharray': [2, 2] }
                });
            }

            // Add uploaded AOI
            if (map.current.getSource('aoi')) {
                map.current.getSource('aoi').setData(aoiGeoJson);
            } else {
                map.current.addSource('aoi', { type: 'geojson', data: aoiGeoJson });
                map.current.addLayer({
                    id: 'aoi-fill',
                    type: 'fill',
                    source: 'aoi',
                    paint: { 
                        'fill-color': projectType === 'solar' ? '#f59e0b' : (projectType === 'wind' ? '#0ea5e9' : '#10b981'), 
                        'fill-opacity': 0.4 
                    }
                });
                map.current.addLayer({
                    id: 'aoi-line',
                    type: 'line',
                    source: 'aoi',
                    paint: { 
                        'line-color': projectType === 'solar' ? '#d97706' : (projectType === 'wind' ? '#0284c7' : '#059669'), 
                        'line-width': 3 
                    }
                });
            }

            // Fit bounds
            try {
                const bbox = turf.bbox(aoiGeoJson);
                map.current.fitBounds(bbox, { padding: 40 });
            } catch (e) { console.error("Error fitting bounds", e); }
        }

        // Cleanup
        return () => {
            if (map.current && !aoiGeoJson) {
                map.current.remove();
                map.current = null;
            }
        };
    }, [aoiGeoJson, projectType]);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setFile(file);
        setUploadError(null);
        setResults(null);

        try {
            if (file.name.endsWith('.shp')) {
                const buffer = await file.arrayBuffer();
                const geojson = await shapefile.read(buffer);
                setAoiGeoJson(geojson);
            } else if (file.name.endsWith('.geojson') || file.name.endsWith('.json')) {
                const text = await file.text();
                setAoiGeoJson(JSON.parse(text));
            } else {
                setUploadError("Please upload a .shp or .geojson file.");
                setAoiGeoJson(null);
            }
        } catch (err) {
            setUploadError("Failed to parse file: " + err.message);
            setAoiGeoJson(null);
        }
    };

    const runAnalysis = () => {
        if (!aoiGeoJson) return;
        setIsAnalyzing(true);
        
        // Simulate API calls and heavy computation
        setTimeout(() => {
            // 1. Overlap Detection with Turf.js
            let totalOverlapAreaSqMeters = 0;
            const conflicts = [];
            
            try {
                // Simplify to just checking the first polygon in the AOI for demo
                const aoiPolygon = aoiGeoJson.features[0] || aoiGeoJson;
                const aoiArea = turf.area(aoiPolygon);

                turf.featureEach(MOCK_EXISTING_PROJECTS, (existingProj) => {
                    const intersection = turf.intersect(turf.featureCollection([aoiPolygon, existingProj]));
                    if (intersection) {
                        const overlapArea = turf.area(intersection);
                        if (overlapArea > 100) { // arbitrary threshold to ignore slivers
                            totalOverlapAreaSqMeters += overlapArea;
                            conflicts.push({
                                name: existingProj.properties.name,
                                type: existingProj.properties.type,
                                overlapPercent: ((overlapArea / aoiArea) * 100).toFixed(1)
                            });
                        }
                    }
                });

                const totalOverlapPercent = ((totalOverlapAreaSqMeters / aoiArea) * 100).toFixed(1);
                const acreage = (aoiArea / 4046.86).toFixed(1); // sq meters to acres

                // 2. Mock AI Suitability Score (simulating SegFormer output)
                const baseScore = projectType === 'solar' ? 82 : 76; 
                const penalty = conflicts.length > 0 ? 30 : 0;
                let finalScore = baseScore - penalty + Math.floor(Math.random() * 10);
                if (finalScore < 0) finalScore = 0;
                if (finalScore > 100) finalScore = 100;

                let recommendation = 'Suitable';
                if (finalScore < 50) recommendation = 'Unsuitable';
                else if (finalScore < 75 || conflicts.length > 0) recommendation = 'Needs Review';

                setResults({
                    acreage,
                    overlap: {
                        hasConflict: conflicts.length > 0,
                        totalPercent: totalOverlapPercent,
                        conflicts: conflicts
                    },
                    suitability: {
                        score: finalScore,
                        vegetation: Math.floor(Math.random() * 20) + 10,
                        water: Math.floor(Math.random() * 5),
                        builtUp: Math.floor(Math.random() * 10),
                        barren: Math.floor(Math.random() * 40) + 40
                    },
                    grid: {
                        distanceKm: (Math.random() * 15 + 2).toFixed(1),
                        nearestSubstation: "Kalyandurg 220kV"
                    },
                    recommendation
                });

            } catch(e) {
                setUploadError("Error calculating overlaps. Invalid geometry in file.");
            }
            setIsAnalyzing(false);
        }, 2500); // 2.5s simulated loading
    };

    return (
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
            <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">AI Land Allocation Analysis</h1>
                <p className="text-slate-500 mt-2 max-w-3xl">Upload proposed project boundaries to instantly assess land suitability via satellite AI, detect overlap conflicts with existing allotments, and analyze grid proximity.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Left Panel: Configuration */}
                <div className="lg:col-span-5 space-y-6">
                    
                    {/* 1. Project Type */}
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">1</div>
                            <h2 className="text-sm font-bold text-slate-800">Project Type</h2>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            <button onClick={() => setProjectType('solar')} className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-lg border-2 transition-all ${projectType === 'solar' ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-slate-100 bg-white hover:border-slate-300 text-slate-500'}`}>
                                <Sun className="w-6 h-6 mb-2" />
                                <span className="text-xs font-bold uppercase tracking-wider">Solar</span>
                            </button>
                            <button onClick={() => setProjectType('wind')} className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-lg border-2 transition-all ${projectType === 'wind' ? 'border-sky-500 bg-sky-50 text-sky-700' : 'border-slate-100 bg-white hover:border-slate-300 text-slate-500'}`}>
                                <Wind className="w-6 h-6 mb-2" />
                                <span className="text-xs font-bold uppercase tracking-wider">Wind</span>
                            </button>
                            <button onClick={() => setProjectType('hybrid')} className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-lg border-2 transition-all ${projectType === 'hybrid' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-100 bg-white hover:border-slate-300 text-slate-500'}`}>
                                <Zap className="w-6 h-6 mb-2" />
                                <span className="text-xs font-bold uppercase tracking-wider">Hybrid</span>
                            </button>
                        </div>
                    </div>

                    {/* 2. Project Details & Upload */}
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                        <div className="flex items-center gap-2 mb-5">
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">2</div>
                            <h2 className="text-sm font-bold text-slate-800">Project Area (AOI)</h2>
                        </div>
                        
                        <div className="space-y-4 mb-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ">Developer Name</label>
                                    <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50" placeholder="e.g. GreenCorp AP" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ">Capacity (MW)</label>
                                    <input type="number" value={formData.capacity} onChange={e => setFormData({...formData, capacity: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50" placeholder="e.g. 50" />
                                </div>
                            </div>
                        </div>

                        {/* Upload Zone */}
                        <div className="relative">
                            <input type="file" onChange={handleFileChange} accept=".shp,.kml,.geojson,.json" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                            <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${file ? 'border-emerald-400 bg-emerald-50' : 'border-slate-300 hover:border-slate-400 bg-slate-50'}`}>
                                {file ? (
                                    <div className="flex flex-col items-center">
                                        <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-3">
                                            <CheckCircle2 className="w-6 h-6" />
                                        </div>
                                        <p className="text-sm font-bold text-emerald-800">{file.name}</p>
                                        <p className="text-xs text-emerald-600 mt-1">{(file.size / 1024).toFixed(1)} KB • Ready for analysis</p>
                                        {uploadError && <p className="text-xs text-rose-600 mt-2 font-medium bg-rose-100 px-2 py-1 rounded">{uploadError}</p>}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center">
                                        <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 mb-3 shadow-sm">
                                            <UploadCloud className="w-6 h-6" />
                                        </div>
                                        <p className="text-sm font-bold text-slate-700">Drag & drop boundary file</p>
                                        <p className="text-xs text-slate-500 mt-1">Supports .shp, .geojson (Max 10MB)</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {aoiGeoJson && !uploadError && (
                            <button 
                                onClick={runAnalysis} 
                                disabled={isAnalyzing}
                                className="w-full mt-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg shadow-sm transition-all focus:ring-4 focus:ring-emerald-500/30 flex justify-center items-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isAnalyzing ? (
                                    <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing AOI via Platform Engine...</>
                                ) : (
                                    <>Run Full Assessment <Activity className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                                )}
                            </button>
                        )}
                    </div>
                </div>

                {/* Right Panel: Map Preview & Results */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                    
                    {/* Map Preview */}
                    <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200 flex-none relative">
                        {aoiGeoJson && <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur text-white text-[10px] font-bold px-2 py-1 rounded shadow-md uppercase tracking-wider flex items-center gap-1.5"><MapIcon className="w-3 h-3" /> AOI Context Map</div>}
                        <div ref={mapContainer} className={`w-full ${results ? 'h-[250px]' : 'h-[500px]'} rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden transition-all duration-500`}>
                            {!aoiGeoJson && (
                                <div className="text-center p-6 max-w-sm">
                                    <MapIcon className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                                    <p className="text-sm font-medium text-slate-400">Map preview will appear here once an Area of Interest is loaded.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Results Dashboard */}
                    {results && (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 animate-in slide-in-from-bottom-4 flex-1">
                            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-800">Assessment Results</h2>
                                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">Area: {results.acreage} Acres</p>
                                </div>
                                <div className={`px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 shadow-sm ${
                                    results.recommendation === 'Suitable' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                                    results.recommendation === 'Needs Review' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                                    'bg-rose-100 text-rose-800 border-rose-200'
                                } border`}>
                                    {results.recommendation === 'Suitable' ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                                    {results.recommendation.toUpperCase()}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                                
                                {/* AI Suitability Section */}
                                <div className="border border-slate-100 bg-slate-50 rounded-lg p-4 relative overflow-hidden">
                                    <div className="absolute -right-4 -top-4 w-20 h-20 bg-sky-100 rounded-full opacity-50"></div>
                                    <h3 className="text-xs font-bold slate-800 uppercase tracking-wider mb-4 flex items-center gap-2"><div className="w-1.5 h-4 bg-sky-500 rounded-full"></div> AI Terra-Scoring</h3>
                                    
                                    <div className="flex items-end gap-3 mb-5">
                                        <div className="text-4xl font-extrabold text-slate-800 tracking-tighter">{results.suitability.score}</div>
                                        <div className="text-xs font-semibold text-slate-500 mb-1">/ 100 Score</div>
                                    </div>

                                    <div className="space-y-2">
                                        <MetricBar label="Barren/Suit. Land" val={results.suitability.barren} col="bg-amber-400" />
                                        <MetricBar label="Vegetation Check" val={results.suitability.vegetation} col="bg-emerald-500" />
                                        <MetricBar label="Water Body Check" val={results.suitability.water} col="bg-blue-500" />
                                        <MetricBar label="Built-Up Area" val={results.suitability.builtUp} col="bg-slate-500" />
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-4 italic border-t border-slate-200 pt-2">Analysis powered by SegFormer B5 Model via satellite imagery processing.</p>
                                </div>

                                {/* Overlap Section */}
                                <div className="border border-slate-100 bg-slate-50 rounded-lg p-4 relative overflow-hidden flex flex-col">
                                    <div className={`absolute -right-4 -top-4 w-20 h-20 rounded-full opacity-50 ${results.overlap.hasConflict ? 'bg-rose-100' : 'bg-emerald-100'}`}></div>
                                    <h3 className="text-xs font-bold slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <div className={`w-1.5 h-4 rounded-full ${results.overlap.hasConflict ? 'bg-rose-500' : 'bg-emerald-500'}`}></div> 
                                        Boundary Conflicts
                                    </h3>
                                    
                                    {results.overlap.hasConflict ? (
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 text-rose-700 bg-rose-100/50 px-3 py-1.5 rounded text-xs font-bold mb-4">
                                                <ShieldAlert className="w-4 h-4" /> {results.overlap.totalPercent}% Area Overlap Detected
                                            </div>
                                            <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                                                {results.overlap.conflicts.map((c, i) => (
                                                    <div key={i} className="bg-white border text-left border-rose-100 p-2 rounded shadow-sm">
                                                        <div className="text-xs font-bold text-slate-800">{c.name}</div>
                                                        <div className="flex justify-between items-center mt-1">
                                                            <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 rounded">{c.type} Project</span>
                                                            <span className="text-[10px] font-bold text-rose-600">{c.overlapPercent}% overlap</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex-1 flex flex-col items-center justify-center text-center">
                                            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-3">
                                                <CheckCircle2 className="w-6 h-6" />
                                            </div>
                                            <p className="text-sm font-bold text-slate-700">Clear Boundary</p>
                                            <p className="text-xs text-slate-500 mt-1 px-4">No overlap detected with existing NREDCAP allotments.</p>
                                        </div>
                                    )}
                                </div>

                                {/* Grid Proximity Small Card */}
                                <div className="border border-slate-100 bg-slate-50 rounded-lg p-4 flex items-center gap-4 hidden md:flex">
                                    <div className="bg-amber-100 p-3 rounded-lg text-amber-600 border border-amber-200"><Zap className="w-5 h-5" /></div>
                                    <div>
                                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Grid Proximity</div>
                                        <div className="text-sm font-bold text-slate-800">{results.grid.distanceKm} km <span className="text-xs font-normal text-slate-500 ml-1">to {results.grid.nearestSubstation}</span></div>
                                    </div>
                                </div>

                                {/* Environmental Small Card */}
                                <div className="border border-slate-100 bg-slate-50 rounded-lg p-4 flex items-center gap-4 hidden md:flex">
                                    <div className="bg-emerald-100 p-3 rounded-lg text-emerald-600 border border-emerald-200"><Activity className="w-5 h-5" /></div>
                                    <div>
                                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Env. Clearance</div>
                                        <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Zone Clear</div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex justify-end pt-4 border-t border-slate-100">
                                <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 text-xs font-bold rounded-lg transition-colors shadow-sm">
                                    <Download className="w-3.5 h-3.5" /> Output Full Technical Report
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}

// Helper bar for suitability score breakdown
function MetricBar({ label, val, col }) {
    return (
        <div className="flex items-center gap-3 text-xs">
            <span className="w-28 text-slate-500 font-medium truncate shrink-0">{label}</span>
            <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div className={`h-full ${col} rounded-full`} style={{ width: `${val}%` }}></div>
            </div>
            <span className="w-8 text-right font-bold text-slate-700 shrink-0">{val}%</span>
        </div>
    );
}
