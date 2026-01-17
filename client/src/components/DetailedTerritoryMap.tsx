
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
import { Map as MapIcon, X, ChevronRight, Tent, Users, Mail, Phone, Edit2, Save, XCircle, Lock } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";

const US_ATLAS_URL = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

// Map dimensions for projection
const WIDTH = 960;
const HEIGHT = 600;

export default function DetailedTerritoryMap() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"territories" | "chapters">("territories");
  const [mapData, setMapData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredState, setHoveredState] = useState<any>(null);
  const [selectedTerritory, setSelectedTerritory] = useState<TerritoryMeta | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<any>(null);

  // Edit Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<TerritoryMeta | null>(null);
  
  // Local Data State (merged with static data)
  const [localTerritoryData, setLocalTerritoryData] = useState<Record<string, TerritoryMeta>>(TERRITORY_META);

  // Load from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem("fcf_territory_data");
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        // Merge with static data structure to ensure new fields/structure updates exist
        const merged = { ...TERRITORY_META };
        Object.keys(parsed).forEach(key => {
          const territoryId = key as keyof typeof TERRITORY_META;
          if (merged[territoryId]) {
             // We only want to preserve leadership and contact info really, but full object replacement is easier for now
             merged[territoryId] = { ...merged[territoryId], ...parsed[key] };
          }
        });
        setLocalTerritoryData(merged);
      } catch (e) {
        console.error("Failed to parse saved territory data", e);
      }
    }
  }, []);

  // Save changes
  const handleSave = () => {
    if (!editForm || !selectedTerritory) return;
    
    const newData = {
      ...localTerritoryData,
      [selectedTerritory.id]: editForm
    };
    
    setLocalTerritoryData(newData);
    localStorage.setItem("fcf_territory_data", JSON.stringify(newData));
    setSelectedTerritory(editForm); // Update current view
    setIsEditing(false);
  };

  // Helper to get data from local state instead of static
  const getTerritoryDataSafe = (tId: string) => {
    return localTerritoryData[tId as keyof typeof localTerritoryData] || TERRITORY_META[tId as keyof typeof TERRITORY_META];
  };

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

    // @ts-ignore - topojson types can be finicky
    const allStates = topojson.feature(mapData, mapData.objects.states).features;
    
    // Mapping State Name -> Code 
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

    // Create Territory Outlines (Merges)
    const territoryGeoms: Record<string, any[]> = {};
    
    processedStates.forEach((feature: any) => {
      const code = feature.properties.code;
      if (code) {
        // Default to unassigned if not found
        const tId = STATE_TO_TERRITORY[code] || "unassigned";
        if (tId !== "unassigned") {
           if (!territoryGeoms[tId]) territoryGeoms[tId] = [];
           territoryGeoms[tId].push(feature);
        }
      }
    });

    const outlines = Object.entries(territoryGeoms).map(([tId, features]) => {
      // @ts-ignore
      const merged = topojson.merge(mapData, mapData.objects.states.geometries.filter((g: any) => {
        const name = g.properties.name;
        const code = nameToCode[name];
        // Only merge if explicitly assigned to this territory
        return STATE_TO_TERRITORY[code] === tId;
      }));
      
      return {
        type: "Feature",
        properties: { territoryId: tId },
        geometry: merged
      };
    });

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
    const tId = STATE_TO_TERRITORY[code];
    // Use local data state
    if (tId && localTerritoryData[tId]) {
      setSelectedTerritory(localTerritoryData[tId]);
      setIsEditing(false); // Reset edit mode on selection change
    }
  };

  return (
    <div className="relative w-full max-w-6xl mx-auto bg-[#2a1e16] rounded-xl overflow-hidden shadow-2xl border-4 border-[#5c4033] flex flex-col md:flex-row min-h-[700px]">
      
      {/* Texture Background */}
      <div className="absolute inset-0 bg-[url('@assets/generated_images/dark_rustic_wood_texture.png')] opacity-20 pointer-events-none z-0" />

      {/* Main Content Area (Map or List) */}
      <div className="relative flex-grow bg-[#E6D2B5] overflow-hidden flex flex-col">
        {/* Paper Texture */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-40 mix-blend-multiply z-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Tab Controls */}
        <div className="relative z-30 flex gap-2 p-4 bg-[#3a2718]/10 border-b border-[#5c4033]/20">
           <button
            onClick={() => setActiveTab("territories")}
            className={`px-4 py-2 rounded font-display font-bold uppercase text-sm tracking-wider transition-all border-2 ${
              activeTab === "territories" 
                ? "bg-[#5c4033] text-[#d4b483] border-[#d4b483]" 
                : "bg-[#2a1e16] text-[#8c735a] border-[#5c4033] hover:text-[#d4b483]"
            }`}
          >
            Territories Map
          </button>
          <button
            onClick={() => setActiveTab("chapters")}
            className={`px-4 py-2 rounded font-display font-bold uppercase text-sm tracking-wider transition-all border-2 ${
              activeTab === "chapters" 
                ? "bg-[#5c4033] text-[#d4b483] border-[#d4b483]" 
                : "bg-[#2a1e16] text-[#8c735a] border-[#5c4033] hover:text-[#d4b483]"
            }`}
          >
            All Chapters
          </button>
        </div>

        {/* Content */}
        <div className="relative flex-grow overflow-hidden">
          {activeTab === "territories" ? (
             loading ? (
              <div className="w-full h-full flex items-center justify-center">
                 <div className="text-[#5c4033] font-display animate-pulse">Loading Cartography...</div>
              </div>
            ) : (
              <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-full relative z-20">
                <g>
                  {/* 1. Base States (Colored) */}
                  {states.map((feature: any) => {
                    const code = feature.properties.code;
                    const tId = STATE_TO_TERRITORY[code];
                    const territory = tId ? localTerritoryData[tId] || TERRITORY_META[tId] : undefined;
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
              </svg>
            )
          ) : (
            <ScrollArea className="h-[600px] w-full p-6 relative z-20">
               <div className="grid gap-6">
                 {Object.values(localTerritoryData)
                   .filter(t => t.id !== 'unassigned')
                   .map(territory => (
                   <div key={territory.id} className="mb-6">
                      <h3 className="text-xl font-display font-bold text-[#5c4033] mb-4 border-b border-[#5c4033]/20 pb-2 flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: territory.color }}></span>
                        {territory.name}
                      </h3>
                      
                      {territory.chapters.length > 0 ? (
                        <div className="grid md:grid-cols-2 gap-4">
                          {territory.chapters.map((chapter, idx) => (
                             <Card key={idx} className="bg-white/50 border-[#5c4033]/20 hover:border-[#5c4033] transition-colors cursor-pointer group" onClick={() => setSelectedChapter(chapter)}>
                               <CardHeader className="p-4">
                                 <CardTitle className="text-base font-bold text-[#3a2718] flex justify-between items-center">
                                   {chapter.name}
                                   <ChevronRight className="w-4 h-4 text-[#5c4033] opacity-0 group-hover:opacity-100 transition-opacity" />
                                 </CardTitle>
                                 {chapter.location && (
                                   <p className="text-sm text-[#5c4033]/70 font-serif italic">{chapter.location}</p>
                                 )}
                               </CardHeader>
                             </Card>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[#5c4033]/60 italic font-serif text-sm">No chapters listed yet.</p>
                      )}
                   </div>
                 ))}
               </div>
            </ScrollArea>
          )}
        </div>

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
      </div>

      {/* Right Sidebar Info Panel */}
      <div className="w-full md:w-96 bg-[#E6D2B5] border-t md:border-t-0 md:border-l border-[#5c4033] relative flex flex-col shadow-[inset_10px_0_20px_rgba(0,0,0,0.1)] h-[600px] md:h-auto overflow-hidden">
        {/* Paper Texture Overlay */}
         <div 
          className="absolute inset-0 pointer-events-none opacity-40 mix-blend-multiply z-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />

        <ScrollArea className="flex-grow relative z-20">
          <div className="p-6">
            {selectedChapter ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                key={`chapter-${selectedChapter.name}`}
              >
                 <div className="flex justify-between items-start mb-6">
                  <div>
                     <button 
                       onClick={() => setSelectedChapter(null)}
                       className="text-[#5c4033] hover:underline text-xs uppercase tracking-widest mb-2 flex items-center gap-1"
                     >
                       ← Back
                     </button>
                     <h2 className="text-2xl font-display font-bold text-[#3a2718] leading-tight">
                       {selectedChapter.name}
                     </h2>
                  </div>
                  <button 
                    onClick={() => setSelectedChapter(null)}
                    className="text-[#3a2718]/50 hover:text-[#3a2718]"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="bg-white/50 p-4 rounded border border-[#5c4033]/20 space-y-3">
                   <h3 className="text-sm font-bold uppercase tracking-widest text-[#5c4033] mb-2 border-b border-[#5c4033]/10 pb-1">Chapter Leadership</h3>
                   {selectedChapter.leadership.map((role: any, i: number) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                        <span className="text-[#5c4033]/70 font-serif italic">{role.role}</span>
                        <span className="text-[#3a2718] font-bold">{role.name || "—"}</span>
                      </div>
                   ))}
                </div>

              </motion.div>
            ) : selectedTerritory ? (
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
                  {/* Leadership Block */}
                  <div className="bg-white/50 p-4 rounded border border-[#5c4033]/20">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-sm font-bold uppercase tracking-widest text-[#5c4033] flex items-center gap-2">
                        <Users className="w-4 h-4" /> Leadership Info
                        {!user && <Lock className="w-3 h-3 text-amber-600" />}
                      </h3>
                      {!isEditing ? (
                        user && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 w-6 p-0 text-[#5c4033] hover:text-[#3a2718]"
                            onClick={() => {
                              setEditForm(selectedTerritory);
                              setIsEditing(true);
                            }}
                          >
                            <Edit2 className="w-3 h-3" />
                          </Button>
                        )
                      ) : (
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 w-6 p-0 text-red-600 hover:text-red-800"
                            onClick={() => setIsEditing(false)}
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 w-6 p-0 text-green-700 hover:text-green-900"
                            onClick={handleSave}
                          >
                            <Save className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                      {isEditing && editForm ? (
                         // Edit Mode
                         editForm.leadership.map((leader, i) => (
                          <div key={i} className="flex flex-col gap-2 pb-3 border-b border-[#5c4033]/5 last:border-0 bg-white/40 p-2 rounded">
                            <Label className="text-xs text-[#5c4033] uppercase tracking-wide font-bold">{leader.role}</Label>
                            
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label className="text-[9px] text-[#5c4033]/60 uppercase">Name</Label>
                                <Input 
                                  className="h-7 text-sm bg-white/80 border-[#5c4033]/20 focus:border-[#5c4033] text-[#3a2718]"
                                  value={leader.name}
                                  placeholder="Name"
                                  onChange={(e) => {
                                    const newLeadership = [...editForm.leadership];
                                    newLeadership[i] = { ...newLeadership[i], name: e.target.value };
                                    setEditForm({ ...editForm, leadership: newLeadership });
                                  }}
                                />
                              </div>
                              <div>
                                <Label className="text-[9px] text-[#5c4033]/60 uppercase">FCF Name</Label>
                                <Input 
                                  className="h-7 text-sm bg-white/80 border-[#5c4033]/20 focus:border-[#5c4033] text-[#3a2718]"
                                  value={leader.fcfName || ""}
                                  placeholder="FCF Name"
                                  onChange={(e) => {
                                    const newLeadership = [...editForm.leadership];
                                    newLeadership[i] = { ...newLeadership[i], fcfName: e.target.value };
                                    setEditForm({ ...editForm, leadership: newLeadership });
                                  }}
                                />
                              </div>
                            </div>
                            
                            <div>
                              <Label className="text-[9px] text-[#5c4033]/60 uppercase">Notes</Label>
                              <Input 
                                className="h-7 text-sm bg-white/80 border-[#5c4033]/20 focus:border-[#5c4033] text-[#3a2718]"
                                value={leader.notes || ""}
                                placeholder="Notes"
                                onChange={(e) => {
                                  const newLeadership = [...editForm.leadership];
                                  newLeadership[i] = { ...newLeadership[i], notes: e.target.value };
                                  setEditForm({ ...editForm, leadership: newLeadership });
                                }}
                              />
                            </div>
                          </div>
                        ))
                      ) : (
                        // View Mode
                        selectedTerritory.leadership.map((leader, i) => (
                          <div key={i} className="flex flex-col border-b border-[#5c4033]/5 last:border-0 pb-2 last:pb-0 mb-1">
                            <span className="text-xs text-[#5c4033]/70 uppercase tracking-wide mb-1 block">{leader.role}</span>
                            <div className="grid grid-cols-[1fr_auto] items-baseline gap-2">
                                <span className="text-[#3a2718] font-serif font-bold">{leader.name || "Vacant"}</span>
                                {leader.fcfName && <span className="text-[#5c4033] font-serif italic text-sm">"{leader.fcfName}"</span>}
                            </div>
                            {leader.notes && <span className="text-[10px] text-[#5c4033]/60 mt-0.5 block">{leader.notes}</span>}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Contact Block */}
                  <div className="bg-white/50 p-4 rounded border border-[#5c4033]/20">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-[#5c4033] mb-3 flex items-center gap-2">
                      <Mail className="w-4 h-4" /> Contact
                    </h3>
                    <div className="space-y-2 text-sm text-[#3a2718]">
                       {isEditing && editForm ? (
                          <div className="space-y-3">
                             <div>
                               <Label className="text-[10px] text-[#5c4033]/70 uppercase tracking-wide font-bold">Email</Label>
                               <Input 
                                 className="h-7 text-sm bg-white/80 border-[#5c4033]/20 text-[#3a2718]"
                                 value={editForm.contact.email}
                                 onChange={(e) => setEditForm({ ...editForm, contact: { ...editForm.contact, email: e.target.value } })}
                               />
                             </div>
                             <div>
                               <Label className="text-[10px] text-[#5c4033]/70 uppercase tracking-wide font-bold">Phone</Label>
                               <Input 
                                 className="h-7 text-sm bg-white/80 border-[#5c4033]/20 text-[#3a2718]"
                                 value={editForm.contact.phone}
                                 onChange={(e) => setEditForm({ ...editForm, contact: { ...editForm.contact, phone: e.target.value } })}
                               />
                             </div>
                          </div>
                       ) : (
                         <>
                           <div className="flex items-center gap-2">
                             <Mail className="w-3 h-3 text-[#5c4033]" />
                             <span>{selectedTerritory.contact.email || "—"}</span>
                           </div>
                           <div className="flex items-center gap-2">
                             <Phone className="w-3 h-3 text-[#5c4033]" />
                             <span>{selectedTerritory.contact.phone || "—"}</span>
                           </div>
                         </>
                       )}
                    </div>
                  </div>

                  {/* Camps Block */}
                  {selectedTerritory.camps.length > 0 && (
                    <div className="bg-white/50 p-4 rounded border border-[#5c4033]/20">
                      <h3 className="text-sm font-bold uppercase tracking-widest text-[#5c4033] mb-3 flex items-center gap-2">
                        <Tent className="w-4 h-4" /> Event Locations
                      </h3>
                      <ul className="list-disc pl-4 text-sm text-[#3a2718] font-serif">
                         {selectedTerritory.camps.map((camp, i) => (
                           <li key={i}>{camp}</li>
                         ))}
                      </ul>
                    </div>
                  )}

                  {/* States List */}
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
                  Select a territory on the map to view leadership info and details.
                </p>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Legend at bottom of sidebar */}
        {!selectedChapter && !selectedTerritory && (
           <div className="p-4 border-t border-[#5c4033]/20 bg-[#fff8ea]/50 relative z-20">
            <h4 className="text-xs font-bold uppercase text-[#5c4033] mb-3 opacity-80">Territory Legend</h4>
            <div className="grid grid-cols-2 gap-2">
               {Object.values(TERRITORY_META).filter(t => t.id !== 'unassigned').map(t => (
                 <div key={t.id} className="flex items-center gap-2">
                   <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: t.color }} />
                   <span className="text-[10px] font-bold text-[#3a2718] uppercase tracking-wide truncate">
                     {t.name}
                   </span>
                 </div>
               ))}
                <div className="flex items-center gap-2">
                   <div className="w-3 h-3 rounded-full shadow-sm bg-[#A9A9A9]" />
                   <span className="text-[10px] font-bold text-[#3a2718] uppercase tracking-wide truncate">
                     Unassigned
                   </span>
                 </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
