import React, { useRef, useEffect } from 'react';
import mapboxgl from 'mapbox-gl';

// Use standard Mapbox token (via .env)
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
mapboxgl.accessToken = MAPBOX_TOKEN;

export default function MapView({ 
    center = [79.0, 15.5], 
    zoom = 6, 
    minZoom = 5, 
    style = 'mapbox://styles/mapbox/light-v11',
    interactive = true
}) {
    const mapContainer = useRef(null);
    const map = useRef(null);

    useEffect(() => {
        if (map.current) return; // initialize map only once
        if (!mapContainer.current) return;

        map.current = new mapboxgl.Map({
            container: mapContainer.current,
            style: style,
            center: center,
            zoom: zoom,
            minZoom: minZoom,
            interactive: interactive,
            attributionControl: false // Create custom one text below if needed
        });

        if (interactive) {
            map.current.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'bottom-right');
        }

        map.current.on('load', () => {
             // Add AP boundaries (using standard administrative boundaries if specific GeoJSON isn't available immediately)
             // We'll just style the basemap to highlight the AP area to keep it simple for the mini-map
             map.current.addSource('ap-boundary', {
                type: 'vector',
                url: 'mapbox://mapbox.country-boundaries-v1'
            });
            // We'll leave the complex styling to the main Mapping page
        });

        return () => {
            if (map.current) {
                map.current.remove();
                map.current = null;
            }
        };
    }, []);

    // Update center if props change
    useEffect(() => {
        if (map.current && center) {
            map.current.flyTo({ center, zoom, duration: 1500 });
        }
    }, [center, zoom]);

    return (
        <div ref={mapContainer} className="w-full h-full rounded-xl overflow-hidden border border-gray-200" />
    );
}
