
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, X, Map as MapIcon, Shield, Info } from "lucide-react";
import { TERRITORY_META, getTerritoryByState, STATE_TO_TERRITORY } from "@/data/fcfTerritories";
import { USMapSVG } from "@/components/USMapSVG";

// Keep existing chapter data for now as placeholder or future use
import { CHAPTER_DATA } from "@/data/territoryData";

const CHAPTER_PINS = [
  { id: "el_rio_colorado", top: 65, left: 8, name: "El Rio Colorado" }, 
  { id: "washakie", top: 25, left: 25, name: "Washakie" }, 
  { id: "kit_carson", top: 45, left: 25, name: "Kit Carson" }, 
  { id: "hawken_rifle", top: 45, left: 45, name: "Hawken Rifle" }, 
  { id: "north_star", top: 15, left: 55, name: "North Star" }, 
  { id: "lewis_clark", top: 45, left: 55, name: "Lewis & Clark" }, 
  { id: "daniel_boone", top: 45, left: 70, name: "Daniel Boone" }, 
  { id: "alamo", top: 80, left: 45, name: "Alamo / San Jacinto" }, 
  { id: "fort_pitt", top: 30, left: 80, name: "Fort Pitt" }, 
  { id: "seminole", top: 85, left: 80, name: "Seminole" }, 
];

export default function TerritoryMap() {
  const [activeTab, setActiveTab] = useState<"territories" | "chapters">("territories");
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [hoveredChapter, setHoveredChapter] = useState<string | null>(null);

  // Helper to get tooltip content
  const getTooltipContent = () => {
    if (activeTab === "territories" && hoveredState) {
      const territory = getTerritoryByState(hoveredState);
      return territory ? `${hoveredState} — ${territory.name}` : hoveredState;
    }
    if (activeTab === "chapters" && hoveredChapter) {
      return hoveredChapter;
    }
    return null;
  };

  return (
    <div className="relative w-full max-w-6xl mx-auto bg-[#2a1e16] rounded-xl overflow-hidden shadow-2xl border-4 border-[#5c4033]">
      
      {/* Texture Layer */}
      <div className="absolute inset-0 bg-[url('@assets/generated_images/dark_rustic_wood_texture.png')] opacity-20 pointer-events-none" />

      {/* Controls */}
      <div className="relative z-20 flex gap-4 p-6 bg-[#3a2718]/80 border-b border-[#5c4033]">
        <button
          onClick={() => setActiveTab("territories")}
          className={`px-6 py-3 rounded font-display font-bold uppercase tracking-wider transition-all border-2 ${
            activeTab === "territories" 
              ? "bg-[#5c4033] text-[#d4b483] border-[#d4b483]" 
              : "bg-[#2a1e16] text-[#8c735a] border-[#5c4033] hover:text-[#d4b483]"
          }`}
        >
          Territories
        </button>
        <button
          onClick={() => setActiveTab("chapters")}
          className={`px-6 py-3 rounded font-display font-bold uppercase tracking-wider transition-all border-2 ${
            activeTab === "chapters" 
              ? "bg-[#5c4033] text-[#d4b483] border-[#d4b483]" 
              : "bg-[#2a1e16] text-[#8c735a] border-[#5c4033] hover:text-[#d4b483]"
          }`}
        >
          Chapters
        </button>
      </div>

      <div className="relative aspect-[16/9] w-full bg-[#E6D2B5] p-8 overflow-hidden">
        {/* Paper Texture Overlay */}
         <div 
          className="absolute inset-0 pointer-events-none opacity-40 mix-blend-multiply"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />

        {activeTab === "territories" ? (
          <div className="w-full h-full relative">
            <USMapSVG 
              onStateHover={setHoveredState} 
              onStateLeave={() => setHoveredState(null)} 
            />

            {/* Territory Labels / Pieces */}
            {Object.values(TERRITORY_META).map((meta) => (
              <div
                key={meta.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{ top: `${meta.labelPosition.top}%`, left: `${meta.labelPosition.left}%` }}
              >
                <div className="flex flex-col items-center">
                  <div className="relative">
                     <Shield className="w-10 h-10 drop-shadow-lg" style={{ fill: meta.color, color: "#3a2718" }} />
                     <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-white/90">FCF</span>
                     </div>
                  </div>
                  <span 
                    className="mt-1 font-display font-bold text-xs md:text-sm uppercase tracking-widest text-[#3a2718] bg-[#fff8ea]/80 px-2 py-0.5 rounded shadow-sm border border-[#5c4033]/20 whitespace-nowrap backdrop-blur-sm"
                  >
                    {meta.name}
                  </span>
                </div>
              </div>
            ))}
            
            {/* Legend */}
            <div className="absolute bottom-4 right-4 bg-[#fff8ea]/90 border-2 border-[#5c4033] p-4 rounded shadow-lg max-w-xs z-10">
              <h4 className="font-display font-bold text-[#5c4033] border-b border-[#5c4033]/20 mb-2 pb-1 text-sm uppercase">Legend</h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                {Object.values(TERRITORY_META).map((meta) => (
                  <div key={meta.id} className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full border border-black/20 shadow-sm" style={{ backgroundColor: meta.color }} />
                    <span className="text-xs font-bold text-[#3a2718]">{meta.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center relative">
            {/* Simple Map Background for Chapters Mode (reusing SVG but gray) */}
             <div className="absolute inset-0 p-8 opacity-20 grayscale pointer-events-none">
                <USMapSVG onStateHover={() => {}} onStateLeave={() => {}} />
             </div>

            <div className="z-10 text-center">
              <div className="inline-block p-6 bg-[#3a2718]/90 rounded-lg border-2 border-[#d4b483] shadow-2xl backdrop-blur-sm">
                <MapIcon className="w-12 h-12 text-[#d4b483] mx-auto mb-4" />
                <h3 className="text-2xl font-display font-bold text-white mb-2">Chapters Map</h3>
                <p className="text-[#d4b483] font-serif italic">Coming Soon</p>
              </div>
            </div>
          </div>
        )}

        {/* Floating Tooltip */}
        <AnimatePresence>
          {getTooltipContent() && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute pointer-events-none z-50 bg-[#3a2718] text-[#d4b483] px-4 py-2 rounded shadow-xl border border-[#d4b483] text-sm font-bold font-display uppercase tracking-wider"
              style={{
                top: "10%",
                left: "50%",
                transform: "translateX(-50%)"
              }}
            >
              {getTooltipContent()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
