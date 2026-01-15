
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, X, Map as MapIcon, Shield } from "lucide-react";
import territoryMap from "@assets/generated_images/vintage_style_map_of_usa_with_parchment_texture_and_faint_animal_illustrations.png";
import { TERRITORY_DATA, CHAPTER_DATA, EntityData } from "@/data/territoryData";

// Coordinates for interactive zones (percentage based)
const TERRITORY_ZONES = [
  { id: "trappers", top: 15, left: 15, width: 25, height: 25 },
  { id: "mountainmen", top: 40, left: 15, width: 25, height: 35 },
  { id: "plainsmen", top: 55, left: 40, width: 20, height: 30 },
  { id: "voyagers", top: 25, left: 55, width: 20, height: 25 },
  { id: "colonials", top: 30, left: 78, width: 15, height: 40 },
];

const CHAPTER_PINS = [
  { id: "rough_riders", top: 20, left: 20 }, // Idaho area
  { id: "hawken_rifle", top: 45, left: 50 }, // Kansas/Missouri area
  { id: "old_hickory", top: 55, left: 70 }, // Tennessee area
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
