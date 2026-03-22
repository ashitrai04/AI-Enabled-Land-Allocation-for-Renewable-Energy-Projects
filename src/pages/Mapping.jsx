import React, { useRef, useEffect, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { Layers, UploadCloud, X, Wind, Sun, Activity, Zap, ShieldAlert, Check } from 'lucide-react';
import * as shapefile from 'shapefile';
import * as turf from '@turf/turf';

// Use standard Mapbox token (via .env)
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
mapboxgl.accessToken = MAPBOX_TOKEN;

// Default layer visibility state
const DEFAULT_LAYERS = {
    'wind-projects': true,
    'solar-projects': true,
    'transmission-lines': false,
    'substations': false,
    'env-clearance': false,
    'uploaded-layers': true
};

export default function Mapping() {
    const mapContainer = useRef(null);
    const map = useRef(null);
    const [mapLoaded, setMapLoaded] = useState(false);
    const [layerVisibility, setLayerVisibility] = useState(DEFAULT_LAYERS);
    const [panelOpen, setPanelOpen] = useState(true);
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [uploadError, setUploadError] = useState(null);
    const [baseMapStyle, setBaseMapStyle] = useState('light-v11');

    // Initialize Mapbox
    useEffect(() => {
        if (map.current) return;

        map.current = new mapboxgl.Map({
            container: mapContainer.current,
            style: 'mapbox://styles/mapbox/light-v11', // Start with light mode for GIS
            center: [79.7400, 15.9129], // Center of AP
            zoom: 6,
            minZoom: 5,
            pitch: 0,
        });

        // Add standard controls
        map.current.addControl(new mapboxgl.NavigationControl(), 'bottom-right');
        map.current.addControl(new mapboxgl.ScaleControl({ maxWidth: 200, unit: 'metric' }), 'bottom-left');

        map.current.on('load', () => {
            setMapLoaded(true);
            setupBaseLayers();
            setupRenewableLayers();
        });

        return () => {
            if (map.current) {
                map.current.remove();
                map.current = null;
            }
        };
    }, []);

    const setupBaseLayers = () => {
        if (!map.current) return;

        // AP State Boundary (Simplified GeoJSON for demo purposes)
        if (!map.current.getSource('ap-boundary')) {
            map.current.addSource('ap-boundary', {
                type: 'geojson',
                data: {
                    type: 'FeatureCollection',
                    features: [{
                        type: 'Feature',
                        geometry: {
                            type: 'Polygon',
                            coordinates: [[[76.7, 13.5], [80.5, 13.5], [84.8, 19.1], [81.5, 19.5], [76.7, 13.5]]] // Rough AP box
                        }
                    }]
                }
            });

            // Boundary Outline
            map.current.addLayer({
                id: 'ap-boundary-line',
                type: 'line',
                source: 'ap-boundary',
                paint: {
                    'line-color': '#0f172a',
                    'line-width': 2,
                    'line-opacity': 0.4,
                    'line-dasharray': [2, 2]
                }
            });
        }
    };

    const setupRenewableLayers = () => {
        if (!map.current) return;

        // 1. Wind Projects (Mock Data)
        map.current.addSource('wind-projects-src', {
            type: 'geojson',
            data: turf.randomPolygon(25, { bbox: [77.0, 14.0, 80.0, 16.0], max_radial_length: 0.05 })
        });

        map.current.addLayer({
            id: 'wind-projects',
            type: 'fill',
            source: 'wind-projects-src',
            paint: { 'fill-color': '#0ea5e9', 'fill-opacity': 0.6 }
        });

        map.current.addLayer({
            id: 'wind-projects-line',
            type: 'line',
            source: 'wind-projects-src',
            paint: { 'line-color': '#0284c7', 'line-width': 2 }
        });

        // 2. Solar Projects (Mock Data)
        map.current.addSource('solar-projects-src', {
            type: 'geojson',
            data: turf.randomPolygon(40, { bbox: [78.0, 13.5, 83.0, 18.0], max_radial_length: 0.03 })
        });

        map.current.addLayer({
            id: 'solar-projects',
            type: 'fill',
            source: 'solar-projects-src',
            paint: { 'fill-color': '#f59e0b', 'fill-opacity': 0.5 }
        });

        map.current.addLayer({
            id: 'solar-projects-line',
            type: 'line',
            source: 'solar-projects-src',
            paint: { 'line-color': '#d97706', 'line-width': 2 }
        });

        // 3. Transmission Lines (Mock Data)
        map.current.addSource('transmission-lines-src', {
            type: 'geojson',
            data: turf.randomLineString(10, { bbox: [77.0, 13.5, 84.0, 19.0], max_length: 2.0 })
        });

        map.current.addLayer({
            id: 'transmission-lines',
            type: 'line',
            source: 'transmission-lines-src',
            layout: { 'visibility': 'none' },
            paint: { 'line-color': '#ef4444', 'line-width': 3, 'line-dasharray': [4, 2] }
        });

        // 4. Environmental Clearance (Mock Data)
        map.current.addSource('env-clearance-src', {
            type: 'geojson',
            data: turf.randomPolygon(5, { bbox: [79.0, 15.0, 83.0, 18.0], max_radial_length: 0.2 })
        });

        map.current.addLayer({
            id: 'env-clearance',
            type: 'fill',
            source: 'env-clearance-src',
            layout: { 'visibility': 'none' },
            paint: { 'fill-color': '#22c55e', 'fill-opacity': 0.2 }
        });

        map.current.addLayer({
            id: 'env-clearance-line',
            type: 'line',
            source: 'env-clearance-src',
            layout: { 'visibility': 'none' },
            paint: { 'line-color': '#16a34a', 'line-width': 2 }
        });
    };

    // Change Base Map Style
    const changeBaseMapStyle = (newStyleId) => {
        if (!map.current || !mapLoaded || baseMapStyle === newStyleId) return;
        
        setBaseMapStyle(newStyleId);
        
        const styleUrl = newStyleId === 'satellite-streets-v12' ? `mapbox://styles/mapbox/${newStyleId}` : `mapbox://styles/mapbox/${newStyleId}`;
        map.current.setStyle(styleUrl);

        map.current.once('style.load', () => {
            setupBaseLayers();
            setupRenewableLayers();

            // Re-apply uploaded user layers
            uploadedFiles.forEach(file => {
                // Add source and layers back for this file
                if (!map.current.getSource(file.id)) {
                    map.current.addSource(file.id, {
                        type: 'geojson',
                        data: file.geojson
                    });
                    map.current.addLayer({
                        id: file.id,
                        type: 'fill',
                        source: file.id,
                        paint: { 'fill-color': file.color, 'fill-opacity': 0.5 }
                    });
                    map.current.addLayer({
                        id: `${file.id}-line`,
                        type: 'line',
                        source: file.id,
                        paint: { 'line-color': file.color, 'line-width': 2 }
                    });
                }
            });

            // Re-apply visibility state to all standard layers
            Object.keys(layerVisibility).forEach(key => {
                if (layerVisibility[key]) {
                    const linesLayer = `${key}-line`;
                    if (map.current.getLayer(key)) map.current.setLayoutProperty(key, 'visibility', 'visible');
                    if (map.current.getLayer(linesLayer)) map.current.setLayoutProperty(linesLayer, 'visibility', 'visible');
                } else {
                    const linesLayer = `${key}-line`;
                    if (map.current.getLayer(key)) map.current.setLayoutProperty(key, 'visibility', 'none');
                    if (map.current.getLayer(linesLayer)) map.current.setLayoutProperty(linesLayer, 'visibility', 'none');
                }
            });
        });
    };

    // Toggle Layer Visibility
    const toggleLayer = (layerId) => {
        if (!map.current || !mapLoaded) return;

        const isVisible = !layerVisibility[layerId];
        setLayerVisibility(prev => ({ ...prev, [layerId]: isVisible }));

        const visibility = isVisible ? 'visible' : 'none';

        // Standard layer toggle (handles both fill and line layers)
        if (map.current.getLayer(layerId)) {
            map.current.setLayoutProperty(layerId, 'visibility', visibility);
        }

        const lineLayerId = `${layerId}-line`;
        if (map.current.getLayer(lineLayerId)) {
            map.current.setLayoutProperty(lineLayerId, 'visibility', visibility);
        }
    };

    // Handle File Upload (SHP to GeoJSON)
    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setUploadError(null);
        const fileName = file.name;
        const fileId = `uploaded-${Date.now()}`;

        try {
            if (fileName.endsWith('.shp')) {
                const buffer = await file.arrayBuffer();
                const geojson = await shapefile.read(buffer);
                addUploadedGeoJson(fileId, fileName, geojson);
            } else if (fileName.endsWith('.geojson') || fileName.endsWith('.json')) {
                const text = await file.text();
                const geojson = JSON.parse(text);
                addUploadedGeoJson(fileId, fileName, geojson);
            } else {
                setUploadError("Unsupported file type. Please upload .shp or .geojson");
            }
        } catch (err) {
            console.error("Upload error:", err);
            setUploadError("Error parsing file: " + err.message);
        }
    };

    const addUploadedGeoJson = (fileId, fileName, geojson) => {
        if (!map.current) return;

        // Calculate a random distinct color for the new layer
        const colors = ['#8b5cf6', '#ec4899', '#14b8a6', '#f43f5e', '#6366f1'];
        const color = colors[uploadedFiles.length % colors.length];

        map.current.addSource(fileId, {
            type: 'geojson',
            data: geojson
        });

        // Add fill
        map.current.addLayer({
            id: fileId,
            type: 'fill',
            source: fileId,
            paint: { 'fill-color': color, 'fill-opacity': 0.5 }
        });

        // Add outline
        map.current.addLayer({
            id: `${fileId}-line`,
            type: 'line',
            source: fileId,
            paint: { 'line-color': color, 'line-width': 2 }
        });

        // Fit bounds to new layer
        try {
            const bbox = turf.bbox(geojson);
            map.current.fitBounds(bbox, { padding: 50 });
        } catch (e) { console.log("Could not calculate bounds"); }

        // Store the full geojson object too so we can restore it on base map style change
        setUploadedFiles(prev => [...prev, { id: fileId, name: fileName, color, geojson }]);
    };

    const removeUploadedFile = (fileId) => {
        if (!map.current) return;
        if (map.current.getLayer(`${fileId}-line`)) map.current.removeLayer(`${fileId}-line`);
        if (map.current.getLayer(fileId)) map.current.removeLayer(fileId);
        if (map.current.getSource(fileId)) map.current.removeSource(fileId);

        setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
    };

    return (
        <div className="relative w-full h-[calc(100vh-140px)] bg-slate-100 flex overflow-hidden">

            {/* Map Container */}
            <div ref={mapContainer} className="absolute inset-0 z-0" />

            {/* Left Layer Control Panel */}
            <div className={`relative z-10 w-80 bg-white/95 backdrop-blur-md shadow-2xl border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out ${panelOpen ? 'translate-x-0' : '-translate-x-full'}`}>

                <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-white">
                    <div className="flex items-center gap-2">
                        <Layers className="w-5 h-5 text-emerald-600" />
                        <h2 className="font-bold text-slate-800 text-sm">GIS Layers</h2>
                    </div>
                    <button onClick={() => setPanelOpen(false)} className="text-slate-400 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 p-1.5 rounded-md transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-6">

                    {/* Basemap Section */}
                    <div className="space-y-3">
                        <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Map Style</h3>
                        <div className="grid grid-cols-2 gap-2">
                            <button 
                                onClick={() => changeBaseMapStyle('light-v11')}
                                className={`py-1.5 px-2 text-xs font-semibold rounded-md border text-center transition-colors ${baseMapStyle === 'light-v11' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
                            >
                                Light
                            </button>
                            <button 
                                onClick={() => changeBaseMapStyle('dark-v11')}
                                className={`py-1.5 px-2 text-xs font-semibold rounded-md border text-center transition-colors ${baseMapStyle === 'dark-v11' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
                            >
                                Dark
                            </button>
                            <button 
                                onClick={() => changeBaseMapStyle('satellite-streets-v12')}
                                className={`py-1.5 px-2 text-xs font-semibold rounded-md border text-center transition-colors ${baseMapStyle === 'satellite-streets-v12' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
                            >
                                Satellite
                            </button>
                            <button 
                                onClick={() => changeBaseMapStyle('outdoors-v12')}
                                className={`py-1.5 px-2 text-xs font-semibold rounded-md border text-center transition-colors ${baseMapStyle === 'outdoors-v12' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
                            >
                                Outdoors
                            </button>
                        </div>
                    </div>

                    <div className="h-px bg-slate-100 w-full" />

                    {/* Renewable Layers Section */}
                    <div className="space-y-3">
                        <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Inventory</h3>

                        <ToggleRow
                            label="Wind Projects"
                            icon={<div className="w-2.5 h-2.5 rounded bg-sky-500 border border-sky-600" />}
                            isActive={layerVisibility['wind-projects']}
                            onToggle={() => toggleLayer('wind-projects')}
                        />
                        <ToggleRow
                            label="Solar Projects"
                            icon={<div className="w-2.5 h-2.5 rounded bg-amber-500 border border-amber-600" />}
                            isActive={layerVisibility['solar-projects']}
                            onToggle={() => toggleLayer('solar-projects')}
                        />
                        <ToggleRow
                            label="Transmission Grid"
                            icon={<div className="w-4 h-0.5 bg-red-500" />}
                            isActive={layerVisibility['transmission-lines']}
                            onToggle={() => toggleLayer('transmission-lines')}
                        />
                        <ToggleRow
                            label="Environmental Clearance Zones"
                            icon={<div className="w-2.5 h-2.5 bg-green-200 border-2 border-green-500 border-dashed" />}
                            isActive={layerVisibility['env-clearance']}
                            onToggle={() => toggleLayer('env-clearance')}
                        />
                    </div>

                    <div className="h-px bg-slate-100 w-full" />

                    {/* Custom Uploads Section */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">User Layers</h3>
                            <label className="cursor-pointer text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-md transition-colors">
                                <UploadCloud className="w-3.5 h-3.5" /> Upload
                                <input type="file" className="hidden" accept=".shp,.kml,.geojson,.json" onChange={handleFileUpload} />
                            </label>
                        </div>

                        {uploadError && <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded border border-rose-100">{uploadError}</p>}

                        {uploadedFiles.length === 0 ? (
                            <p className="text-xs text-slate-400 italic">No custom layers uploaded. Add SHP or GeoJSON files to view them on the map.</p>
                        ) : (
                            <div className="space-y-2">
                                {uploadedFiles.map(file => (
                                    <div key={file.id} className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 rounded-lg group">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: file.color }}></div>
                                            <span className="text-xs text-slate-700 font-medium truncate">{file.name}</span>
                                        </div>
                                        <button onClick={() => removeUploadedFile(file.id)} className="text-slate-400 hover:text-rose-600 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Toggle Panel Button (when closed) */}
            {!panelOpen && (
                <button
                    onClick={() => setPanelOpen(true)}
                    className="absolute top-4 left-4 z-20 bg-white shadow-lg p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-emerald-600 transition-colors"
                >
                    <Layers className="w-5 h-5" />
                </button>
            )}

            {/* Legend (Bottom Right) */}
            <div className="absolute bottom-6 right-6 z-10 bg-white/95 backdrop-blur-md shadow-xl border border-slate-200 rounded-xl p-4 w-48">
                <h4 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">Legend</h4>
                <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-600"><div className="w-3 h-3 rounded bg-amber-500/50 border border-amber-600"></div> Solar Project</div>
                    <div className="flex items-center gap-2 text-xs text-slate-600"><div className="w-3 h-3 rounded bg-sky-500/60 border border-sky-600"></div> Wind Project</div>
                    <div className="flex items-center gap-2 text-xs text-slate-600"><div className="w-4 h-0.5 bg-red-500"></div> Transmission Line</div>
                    <div className="flex items-center gap-2 text-xs text-slate-600"><div className="w-3 h-3 bg-green-200/50 border-2 border-green-500 border-dashed"></div> Env. Clearance</div>
                </div>
            </div>

        </div>
    );
}

// Custom Toggle Switch Component
function ToggleRow({ label, icon, isActive, onToggle }) {
    return (
        <div className="flex items-center justify-between py-1 group cursor-pointer" onClick={onToggle}>
            <div className="flex items-center gap-2.5">
                {icon}
                <span className={`text-xs transition-colors ${isActive ? 'text-slate-800 font-medium' : 'text-slate-500'}`}>{label}</span>
            </div>

            <div className={`w-8 h-4.5 rounded-full relative transition-colors duration-300 ease-in-out flex items-center shrink-0 ${isActive ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                <div className={`w-3.5 h-3.5 bg-white rounded-full shadow-sm absolute top-0.5 transition-transform duration-300 ease-in-out ${isActive ? 'translate-x-4' : 'translate-x-0.5'}`}></div>
            </div>
        </div>
    );
}
