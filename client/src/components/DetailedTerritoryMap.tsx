
import { useEffect, useState, useMemo } from "react";
import * as topojson from "topojson-client";
import { geoAlbersUsa, geoPath } from "d3-geo";
import { motion, AnimatePresence } from "framer-motion";
import { 
  TERRITORY_META, 
  getTerritoryByState, 
  STATE_TO_TERRITORY,
  TerritoryMeta
} from "@/data/fcfMapData";
import { Map as MapIcon, Info, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const US_ATLAS_URL = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

// Map dimensions for projection
const WIDTH = 960;
const HEIGHT = 600;

export default function DetailedTerritoryMap() {
  const [activeTab, setActiveTab] = useState<"territories" | "chapters">("territories");
  const [mapData, setMapData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredState, setHoveredState] = useState<any>(null);
  const [selectedTerritory, setSelectedTerritory] = useState<TerritoryMeta | null>(null);

  // Fetch TopoJSON
  useEffect(() => {
    fetch(US_ATLAS_URL)
      .then(res => res.json())
      .then(data => {
        setMapData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load map data", err);
        setLoading(false);
      });
  }, []);

  // Process Geometry
  const { states, territoryOutlines, stateMesh } = useMemo(() => {
    if (!mapData) return { states: [], territoryOutlines: [], stateMesh: null };

    // 1. Get all states as GeoJSON features
    // @ts-ignore - topojson types can be finicky
    const allStates = topojson.feature(mapData, mapData.objects.states).features;

    // 2. Add properties (like state code) if missing or normalize them
    // The us-atlas file usually has "name" (e.g., "Texas"). We need to map names to codes if codes aren't there.
    // Actually, us-atlas uses FIPS codes or names. Let's create a lookup if needed.
    // For simplicity in this mockup, I'll use a name-to-code map since I defined data by Code.
    
    // Mapping State Name -> Code (Partial list for the territories defined)
    const nameToCode: Record<string, string> = {
      "Alabama": "AL", "Alaska": "AK", "Arizona": "AZ", "Arkansas": "AR", "California": "CA",
      "Colorado": "CO", "Connecticut": "CT", "Delaware": "DE", "Florida": "FL", "Georgia": "GA",
      "Hawaii": "HI", "Idaho": "ID", "Illinois": "IL", "Indiana": "IN", "Iowa": "IA",
      "Kansas": "KS", "Kentucky": "KY", "Louisiana": "LA", "Maine": "ME", "Maryland": "MD",
      "Massachusetts": "MA", "Michigan": "MI", "Minnesota": "MN", "Mississippi": "MS", "Missouri": "MO",
      "Montana": "MT", "Nebraska": "NE", "Nevada": "NV", "New Hampshire": "NH", "New Jersey": "NJ",
      "New Mexico": "NM", "New York": "NY", "North Carolina": "NC", "North Dakota": "ND", "Ohio": "OH",
      "Oklahoma": "OK", "Oregon": "OR", "Pennsylvania": "PA", "Rhode Island": "RI", "South Carolina": "SC",
      "South Dakota": "SD", "Tennessee": "TN", "Texas": "TX", "Utah": "UT", "Vermont": "VT",
      "Virginia": "VA", "Washington": "WA", "West Virginia": "WV", "Wisconsin": "WI", "Wyoming": "WY",
      "District of Columbia": "DC"
    };

    const processedStates = allStates.map((feature: any) => {
      const name = feature.properties.name;
      const code = nameToCode[name];
      return {
        ...feature,
        properties: { ...feature.properties, code }
      };
    });

    // 3. Create Territory Outlines (Merges)
    // We group geometries by territory ID
    const territoryGeoms: Record<string, any[]> = {};
    
    processedStates.forEach((feature: any) => {
      const code = feature.properties.code;
      if (code) {
        const tId = STATE_TO_TERRITORY[code];
        if (tId) {
          if (!territoryGeoms[tId]) territoryGeoms[tId] = [];
          territoryGeoms[tId].push(feature);
        }
      }
    });

    const outlines = Object.entries(territoryGeoms).map(([tId, features]) => {
      // Create a geometry collection for merge
      const collection = { type: "GeometryCollection", geometries: features.map(f => f.geometry) };
      // @ts-ignore
      const merged = topojson.merge(mapData, mapData.objects.states.geometries.filter((g: any) => {
        // We need to match the geometry to the feature we found.
        // topojson.merge expects raw topology geometries, not GeoJSON features.
        // This is tricky. simpler approach: 
        // Iterate raw geometries, find their name, check if it belongs to this territory.
        const name = g.properties.name;
        const code = nameToCode[name];
        return STATE_TO_TERRITORY[code] === tId;
      }));
      
      return {
        type: "Feature",
        properties: { territoryId: tId },
        geometry: merged
      };
    });

    // 4. State Mesh (all inner borders)
    // @ts-ignore
    const mesh = topojson.mesh(mapData, mapData.objects.states, (a, b) => a !== b);

    return { states: processedStates, territoryOutlines: outlines, stateMesh: mesh };
  }, [mapData]);

  // Projection setup
  const projection = geoAlbersUsa().scale(1300).translate([WIDTH / 2, HEIGHT / 2]);
  const pathGenerator = geoPath().projection(projection);

  // Interaction
  const handleStateClick = (feature: any) => {
    if (activeTab !== "territories") return;
    const code = feature.properties.code;
    const territory = getTerritoryByState(code);
    if (territory) setSelectedTerritory(territory);
  };

  return (
    <div className="relative w-full max-w-6xl mx-auto bg-[#2a1e16] rounded-xl overflow-hidden shadow-2xl border-4 border-[#5c4033] flex flex-col md:flex-row">
      
      {/* Texture Background */}
      <div className="absolute inset-0 bg-[url('@assets/generated_images/dark_rustic_wood_texture.png')] opacity-20 pointer-events-none z-0" />

      {/* Main Map Area */}
      <div className="relative flex-grow h-[600px] bg-[#E6D2B5] overflow-hidden">
        {/* Paper Texture */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-40 mix-blend-multiply z-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Tab Controls */}
        <div className="absolute top-4 left-4 z-30 flex gap-2">
           <button
            onClick={() => setActiveTab("territories")}
            className={`px-4 py-2 rounded font-display font-bold uppercase text-sm tracking-wider transition-all border-2 ${
              activeTab === "territories" 
                ? "bg-[#5c4033] text-[#d4b483] border-[#d4b483]" 
                : "bg-[#2a1e16] text-[#8c735a] border-[#5c4033] hover:text-[#d4b483]"
            }`}
          >
            Territories
          </button>
          <button
            onClick={() => setActiveTab("chapters")}
            className={`px-4 py-2 rounded font-display font-bold uppercase text-sm tracking-wider transition-all border-2 ${
              activeTab === "chapters" 
                ? "bg-[#5c4033] text-[#d4b483] border-[#d4b483]" 
                : "bg-[#2a1e16] text-[#8c735a] border-[#5c4033] hover:text-[#d4b483]"
            }`}
          >
            Chapters
          </button>
        </div>

        {loading ? (
          <div className="w-full h-full flex items-center justify-center">
             <div className="text-[#5c4033] font-display animate-pulse">Loading Cartography...</div>
          </div>
        ) : (
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-full relative z-20">
            {activeTab === "territories" && (
              <g>
                {/* 1. Base States (Colored) */}
                {states.map((feature: any) => {
                  const code = feature.properties.code;
                  const territory = getTerritoryByState(code);
                  const isHovered = hoveredState === code;
                  
                  return (
                    <path
                      key={`state-${feature.id || code}`}
                      d={pathGenerator(feature) || ""}
                      fill={territory ? territory.color : "#D3D3D3"}
                      stroke="none"
                      className="transition-opacity duration-200 cursor-pointer"
                      style={{ opacity: isHovered ? 0.8 : 1 }}
                      onMouseEnter={() => setHoveredState(code)}
                      onMouseLeave={() => setHoveredState(null)}
                      onClick={() => handleStateClick(feature)}
                    />
                  );
                })}

                {/* 2. State Borders (Thin) */}
                {stateMesh && (
                  <path
                    d={pathGenerator(stateMesh) || ""}
                    fill="none"
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth="0.5"
                    pointerEvents="none"
                  />
                )}

                {/* 3. Territory Outlines (Thick) */}
                {territoryOutlines.map((feature: any, i) => (
                  <path
                    key={`outline-${i}`}
                    d={pathGenerator(feature.geometry) || ""}
                    fill="none"
                    stroke="#3a2718"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pointerEvents="none"
                  />
                ))}
              </g>
            )}

            {activeTab === "chapters" && (
               <g>
                 {/* Gray Background States */}
                 {states.map((feature: any) => (
                    <path
                      key={`state-gray-${feature.id}`}
                      d={pathGenerator(feature) || ""}
                      fill="#D3D3D3"
                      stroke="#fff"
                      strokeWidth="0.5"
                      className="opacity-50"
                    />
                  ))}
               </g>
            )}
          </svg>
        )}

        {/* Hover Tooltip */}
        <AnimatePresence>
          {hoveredState && activeTab === "territories" && (
             <motion.div
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0 }}
               className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-[#3a2718] text-[#d4b483] px-4 py-2 rounded shadow-xl border border-[#d4b483] z-40 pointer-events-none"
             >
               <span className="font-bold">{hoveredState}</span>
               {getTerritoryByState(hoveredState) && (
                 <span className="font-serif italic text-white/80"> — {getTerritoryByState(hoveredState)?.name}</span>
               )}
             </motion.div>
          )}
        </AnimatePresence>

        {activeTab === "chapters" && (
           <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
              <div className="bg-[#3a2718]/90 p-6 rounded border-2 border-[#d4b483] backdrop-blur-sm text-center">
                 <MapIcon className="w-12 h-12 text-[#d4b483] mx-auto mb-2" />
                 <h3 className="text-xl font-bold text-white">Chapters Map</h3>
                 <p className="text-[#d4b483]">Coming Soon</p>
              </div>
           </div>
        )}
      </div>

      {/* Right Sidebar Info Panel */}
      <div className="w-full md:w-80 bg-[#E6D2B5] border-t md:border-t-0 md:border-l border-[#5c4033] relative flex flex-col shadow-[inset_10px_0_20px_rgba(0,0,0,0.1)]">
        {/* Paper Texture Overlay */}
         <div 
          className="absolute inset-0 pointer-events-none opacity-40 mix-blend-multiply z-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />

        <div className="p-6 relative z-20 flex-grow">
          {selectedTerritory ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              key={selectedTerritory.id}
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                   <h2 className="text-3xl font-display font-bold text-[#3a2718] leading-none mb-1">
                     {selectedTerritory.name}
                   </h2>
                   <div className="h-1 w-20" style={{ backgroundColor: selectedTerritory.color }}></div>
                </div>
                <button 
                  onClick={() => setSelectedTerritory(null)}
                  className="text-[#3a2718]/50 hover:text-[#3a2718]"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="bg-white/50 p-4 rounded border border-[#5c4033]/20">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-[#5c4033] mb-3 flex items-center gap-2">
                    <Info className="w-4 h-4" /> Native Wildlife
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedTerritory.animals.map((animal, i) => (
                      <div key={i} className="flex items-center gap-2 text-[#3a2718]">
                        <span className="text-2xl" role="img" aria-label={animal.name}>{animal.icon}</span>
                        <span className="font-serif font-bold text-sm">{animal.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                   <h3 className="text-sm font-bold uppercase tracking-widest text-[#5c4033] mb-3">
                     States
                   </h3>
                   <div className="flex flex-wrap gap-2">
                     {Object.entries(STATE_TO_TERRITORY)
                       .filter(([_, tId]) => tId === selectedTerritory.id)
                       .map(([stateCode]) => (
                         <span key={stateCode} className="bg-[#3a2718] text-[#d4b483] px-2 py-1 rounded text-xs font-bold shadow-sm">
                           {stateCode}
                         </span>
                       ))}
                   </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-[#5c4033]/60 text-center space-y-4">
              <MapIcon className="w-16 h-16 opacity-50" />
              <p className="font-serif italic text-lg">
                Select a territory on the map to view details, wildlife, and states.
              </p>
            </div>
          )}
        </div>

        {/* Legend at bottom of sidebar */}
        <div className="p-4 border-t border-[#5c4033]/20 bg-[#fff8ea]/50 relative z-20">
          <h4 className="text-xs font-bold uppercase text-[#5c4033] mb-3 opacity-80">Territory Legend</h4>
          <div className="grid grid-cols-2 gap-2">
             {Object.values(TERRITORY_META).map(t => (
               <div key={t.id} className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: t.color }} />
                 <span className="text-[10px] font-bold text-[#3a2718] uppercase tracking-wide truncate">
                   {t.name}
                 </span>
               </div>
             ))}
          </div>
        </div>
      </div>

    </div>
  );
}
