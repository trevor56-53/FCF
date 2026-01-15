
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, X, Map as MapIcon, Shield } from "lucide-react";
import territoryMap from "@assets/generated_images/vintage_style_map_of_usa_with_parchment_texture_and_faint_animal_illustrations.png";
import { TERRITORY_DATA, CHAPTER_DATA, EntityData } from "@/data/territoryData";

// Coordinates for interactive zones (percentage based)
const TERRITORY_ZONES = [
  // West Coast: WA, OR, CA
  { id: "spanish_explorers", top: 10, left: 2, width: 12, height: 65 },
  
  // Mountain West: ID, MT, WY, UT, NV, Western CO
  { id: "mountainmen", top: 10, left: 15, width: 20, height: 50 },
  
  // Great Plains: ND, SD, NE, KS, Eastern CO
  { id: "trappers", top: 10, left: 36, width: 14, height: 45 },
  
  // Texas & Near Southwest: TX, OK, NM, LA
  { id: "lone_star", top: 60, left: 30, width: 25, height: 35 },
  
  // Great Lakes: MN, WI, MI, Northern IL
  { id: "voyagers", top: 10, left: 51, width: 18, height: 30 },
  
  // Central Midwest: IA, MO, IL, IN, OH
  { id: "pioneers", top: 41, left: 51, width: 15, height: 20 },
  
  // Appalachians: KY, TN, WV, VA
  { id: "old_hickory", top: 45, left: 67, width: 15, height: 20 },
  
  // Northeast: PA, NY, New England
  { id: "keystone", top: 10, left: 70, width: 28, height: 35 },
  
  // Deep South: GA, AL, MS, LA
  { id: "cracker", top: 66, left: 58, width: 18, height: 20 },
  
  // Southeast Coast: FL, Southern GA
  { id: "seminoles", top: 80, left: 75, width: 15, height: 20 },
  
  // Alaska (Separate box, usually bottom left or top left in inserts)
  // Assuming a standard map, we'll place a small box or rely on user knowing where AK is if visual not present
  // For now, placing top left corner as a placeholder
  { id: "denali", top: 5, left: 5, width: 10, height: 10 }, 
];

const CHAPTER_PINS = [
  { id: "el_rio_colorado", top: 65, left: 8 }, // Southern CA
  { id: "washakie", top: 25, left: 25 }, // Wyoming
  { id: "kit_carson", top: 45, left: 25 }, // Colorado/Utah area
  { id: "hawken_rifle", top: 45, left: 45 }, // Kansas
  { id: "north_star", top: 15, left: 55 }, // Minnesota
  { id: "lewis_clark", top: 45, left: 55 }, // Missouri
  { id: "daniel_boone", top: 45, left: 70 }, // Kentucky
  { id: "alamo", top: 80, left: 45 }, // Texas
  { id: "fort_pitt", top: 30, left: 80 }, // PA
  { id: "seminole", top: 85, left: 80 }, // Florida
];

export default function TerritoryMap() {
  const [activeTab, setActiveTab] = useState<"territories" | "chapters">("territories");
  const [selectedEntity, setSelectedEntity] = useState<EntityData | null>(null);
  const [hoveredEntity, setHoveredEntity] = useState<EntityData | null>(null);

  const handleZoneClick = (id: string) => {
    const data = TERRITORY_DATA.find(t => t.id === id);
    if (data) setSelectedEntity(data);
  };

  const handlePinClick = (id: string) => {
    const data = CHAPTER_DATA.find(c => c.id === id);
    if (data) setSelectedEntity(data);
  };

  return (
    <div className="relative w-full max-w-6xl mx-auto aspect-[16/9] bg-[#2a1e16] rounded-xl overflow-hidden shadow-2xl border-4 border-[#5c4033]">
      {/* Map Background */}
      <img 
        src={territoryMap} 
        alt="FCF Territories Map" 
        className="absolute inset-0 w-full h-full object-cover opacity-80"
      />
      
      {/* Overlay Texture */}
      <div className="absolute inset-0 bg-[#d4b483]/10 mix-blend-sepia pointer-events-none" />

      {/* Controls */}
      <div className="absolute top-6 left-6 z-20 flex gap-4">
        <button
          onClick={() => setActiveTab("territories")}
          className={`px-6 py-3 rounded font-display font-bold uppercase tracking-wider transition-all border-2 ${
            activeTab === "territories" 
              ? "bg-[#5c4033] text-[#d4b483] border-[#3a2718]" 
              : "bg-[#d4b483] text-[#5c4033] border-[#5c4033] hover:bg-[#c4a473]"
          }`}
        >
          Territories
        </button>
        <button
          onClick={() => setActiveTab("chapters")}
          className={`px-6 py-3 rounded font-display font-bold uppercase tracking-wider transition-all border-2 ${
            activeTab === "chapters" 
              ? "bg-[#5c4033] text-[#d4b483] border-[#3a2718]" 
              : "bg-[#d4b483] text-[#5c4033] border-[#5c4033] hover:bg-[#c4a473]"
          }`}
        >
          Chapters
        </button>
      </div>

      {/* Interactive Layer */}
      <div className="absolute inset-0 z-10">
        {activeTab === "territories" && TERRITORY_ZONES.map((zone) => (
          <div
            key={zone.id}
            className="absolute cursor-pointer group"
            style={{
              top: `${zone.top}%`,
              left: `${zone.left}%`,
              width: `${zone.width}%`,
              height: `${zone.height}%`,
            }}
            onClick={() => handleZoneClick(zone.id)}
            onMouseEnter={() => setHoveredEntity(TERRITORY_DATA.find(t => t.id === zone.id) || null)}
            onMouseLeave={() => setHoveredEntity(null)}
          >
            <div className="w-full h-full border-2 border-transparent group-hover:border-[#5c4033]/50 group-hover:bg-[#5c4033]/10 rounded-lg transition-all flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 bg-[#2a1e16] text-[#d4b483] px-2 py-1 rounded text-sm font-bold shadow-lg transition-opacity pointer-events-none">
                {TERRITORY_DATA.find(t => t.id === zone.id)?.name}
              </span>
            </div>
          </div>
        ))}

        {activeTab === "chapters" && CHAPTER_PINS.map((pin) => (
          <button
            key={pin.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 group"
            style={{ top: `${pin.top}%`, left: `${pin.left}%` }}
            onClick={() => handlePinClick(pin.id)}
            onMouseEnter={() => setHoveredEntity(CHAPTER_DATA.find(c => c.id === pin.id) || null)}
            onMouseLeave={() => setHoveredEntity(null)}
          >
            <div className="relative">
              <Shield className="w-8 h-8 text-[#5c4033] fill-[#d4b483] drop-shadow-lg group-hover:scale-110 transition-transform" />
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-32 text-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <span className="bg-[#2a1e16] text-[#d4b483] text-xs font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap">
                  {CHAPTER_DATA.find(c => c.id === pin.id)?.name}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Info Modal/Panel */}
      <AnimatePresence>
        {(selectedEntity || hoveredEntity) && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute top-6 right-6 z-30 w-80 bg-[#d4b483] border-4 border-[#5c4033] rounded-lg shadow-2xl overflow-hidden"
          >
            <div className="bg-[#5c4033] p-4 flex justify-between items-center">
              <h3 className="text-[#d4b483] font-display font-bold text-xl uppercase tracking-wider">
                {(selectedEntity || hoveredEntity)?.name}
              </h3>
              {selectedEntity && (
                <button onClick={() => setSelectedEntity(null)} className="text-[#d4b483] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            
            <div className="p-6 bg-[url('@assets/generated_images/dark_rustic_wood_texture.png')] bg-cover relative">
              <div className="absolute inset-0 bg-[#d4b483]/90" />
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-2 mb-4 border-b border-[#5c4033]/20 pb-2">
                  <MapIcon className="w-5 h-5 text-[#5c4033]" />
                  <span className="text-[#5c4033] font-bold uppercase text-sm tracking-widest">Leadership Roster</span>
                </div>
                
                <div className="space-y-3">
                  {(selectedEntity || hoveredEntity)?.leadership.map((leader, i) => (
                    <div key={i} className="flex justify-between items-center">
                      <span className="text-[#5c4033]/70 font-serif italic text-sm">{leader.role}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[#2a1e16] font-bold">{leader.name}</span>
                        <User className="w-4 h-4 text-[#5c4033]" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
