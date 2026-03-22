# AI-Enabled Land Allocation for Renewable Energy Projects

A comprehensive GIS web platform customized for the **New & Renewable Energy Development Corporation of Andhra Pradesh (NREDCAP)** to automate land allotment tracking, identify boundary overlaps, and assess land suitability using AI models. Developed by **Yantrikaran Innovations**.

## Core Features
1. **Interactive GIS Mapping**: Powered by Mapbox GL JS with support for Light, Dark, Satellite, and Outdoors visualizations.
2. **AI Suitability & Overlap Engine**: 
   - Drag-and-drop support for `.shp` and `.geojson` proposed project boundaries.
   - Instant Area of Interest (AOI) geospatial collision detection against existing state allotments using Turf.js.
   - Land suitability heuristics engine simulating satellite vegetation and built-up analysis.
3. **Pipeline Dashboard**: Live data visualization of the state's wind and solar capacity mix using Recharts.
4. **Decision Support System (DSS)**: Client-side dynamic PDF generation combining map data and technical insights for nodal officers using `jsPDF`.

## Tech Stack
- Frontend: **React 18** + **Vite**
- Styling: **Tailwind CSS 3**
- Spatial: **Mapbox GL JS** + **Turf.js** + **shapefile**
- Viz: **Recharts** + **Lucide Icons**

## Local Development
1. Clone the repository
2. Install dependencies: `npm install`
3. Create a `.env` file referencing `.env.example`.
4. Run the development server: `npm run dev`

## Environment Variables
This application requires Mapbox access to function properly. See `.env.example` for details.
