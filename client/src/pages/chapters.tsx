import { Link } from "wouter";
import { useState, useRef } from "react";
import AppLayout from "@/components/AppLayout";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";
import territoryMap from "/images/fcf-territory-map.png";
import { useAuth } from "@/hooks/use-auth";
import { Lock, BookOpen, Compass, LogIn, ChevronRight, ClipboardList, X, Users, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canAccess } from "@shared/permissions";
import { motion, AnimatePresence } from "framer-motion";

interface Territory {
  id: string;
  name: string;
  color: string;
  states: string;
  path: string;
}

const TERRITORIES: Territory[] = [
  { 
    id: "voyagers", 
    name: "Voyagers", 
    color: "#E53935", 
    states: "MN, WI, IL, IN, OH, MI",
    path: "M 520 80 L 580 80 L 600 120 L 620 100 L 680 100 L 680 180 L 620 200 L 580 180 L 520 200 L 480 160 Z"
  },
  { 
    id: "mountainmen", 
    name: "Mountainmen", 
    color: "#2E7D32", 
    states: "WA, OR, CA, NV, AZ, HI",
    path: "M 40 60 L 120 60 L 120 120 L 160 120 L 160 200 L 120 280 L 80 340 L 40 280 L 20 200 Z"
  },
  { 
    id: "colonials", 
    name: "Colonials", 
    color: "#1565C0", 
    states: "ME, NH, VT, MA, RI, CT, NY, NJ, PA, DE, MD, DC",
    path: "M 740 40 L 820 20 L 860 60 L 860 120 L 820 180 L 780 200 L 740 180 L 700 140 L 700 80 Z"
  },
  { 
    id: "trappers", 
    name: "Trappers", 
    color: "#E57373", 
    states: "MT, ID, WY, UT, CO, AK",
    path: "M 120 60 L 280 60 L 320 80 L 320 180 L 280 220 L 200 220 L 160 200 L 120 120 Z"
  },
  { 
    id: "riflemen", 
    name: "Riflemen", 
    color: "#9E9E9E", 
    states: "VA, WV, NC, SC, GA, FL",
    path: "M 700 180 L 780 200 L 820 240 L 800 320 L 760 380 L 700 360 L 660 300 L 660 220 Z"
  },
  { 
    id: "rivermen", 
    name: "Rivermen", 
    color: "#4FC3F7", 
    states: "LA, MS, AL, TN, KY, AR",
    path: "M 480 240 L 580 220 L 660 220 L 660 300 L 620 360 L 540 380 L 480 340 L 440 280 Z"
  },
  { 
    id: "explorers", 
    name: "Explorers", 
    color: "#FDD835", 
    states: "ND, SD, NE, KS, IA, MO",
    path: "M 280 80 L 480 80 L 520 80 L 520 200 L 480 240 L 400 260 L 320 240 L 280 180 Z"
  },
  { 
    id: "plainsmen", 
    name: "Plainsmen", 
    color: "#8D6E63", 
    states: "NM, TX, OK",
    path: "M 200 220 L 320 240 L 400 260 L 440 280 L 480 340 L 540 380 L 500 440 L 380 460 L 280 400 L 200 320 Z"
  },
];

export default function ChaptersPage() {
  const { user } = useAuth();
  const userLevel = user?.role ?? 1;
  const isLeader = canAccess(userLevel, "CHAPTER_DASHBOARD");
  const [selectedTerritory, setSelectedTerritory] = useState<Territory | null>(null);
  const [hoveredTerritory, setHoveredTerritory] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  
  return (
    <AppLayout>
      <div 
        className="min-h-screen bg-background relative"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${woodTexture})`,
          backgroundSize: 'cover',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="container mx-auto px-6 py-12 relative z-10">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-4 drop-shadow-lg">
              Territories & Chapters
            </h1>
            <p className="text-xl text-gray-300 font-serif max-w-2xl mx-auto">
              Click on any region to explore FCF territories across the nation.
            </p>
            {!user && (
              <div className="mt-6 inline-flex items-center gap-2 bg-amber-900/30 text-amber-500 px-4 py-2 rounded-full border border-amber-900/50 text-sm">
                <Lock className="w-4 h-4" />
                <span>Login required to join a chapter or request approval</span>
              </div>
            )}
          </div>

          <div className="bg-stone-900/60 rounded-xl border border-stone-700 p-6 mb-8">
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-1 relative" ref={mapRef}>
                <div className="relative">
                  <img 
                    src={territoryMap} 
                    alt="FCF Territory Map" 
                    className="w-full rounded-lg shadow-lg"
                    data-testid="img-territory-map"
                    useMap="#territory-map"
                  />
                  <svg 
                    className="absolute inset-0 w-full h-full"
                    viewBox="0 0 900 500"
                    preserveAspectRatio="xMidYMid slice"
                    style={{ pointerEvents: 'none' }}
                  >
                    {TERRITORIES.map((territory) => (
                      <path
                        key={territory.id}
                        d={territory.path}
                        fill={hoveredTerritory === territory.id || selectedTerritory?.id === territory.id ? territory.color : "transparent"}
                        fillOpacity={hoveredTerritory === territory.id ? 0.4 : selectedTerritory?.id === territory.id ? 0.5 : 0}
                        stroke={selectedTerritory?.id === territory.id ? "#fff" : "transparent"}
                        strokeWidth={2}
                        className="cursor-pointer transition-all duration-200"
                        style={{ pointerEvents: 'auto' }}
                        onClick={() => setSelectedTerritory(territory)}
                        onMouseEnter={() => setHoveredTerritory(territory.id)}
                        onMouseLeave={() => setHoveredTerritory(null)}
                        data-testid={`map-region-${territory.id}`}
                      />
                    ))}
                  </svg>
                </div>
                
                {hoveredTerritory && !selectedTerritory && (
                  <div className="absolute bottom-4 left-4 bg-black/80 backdrop-blur px-4 py-2 rounded-lg border border-white/20">
                    <p className="text-white font-medium">
                      {TERRITORIES.find(t => t.id === hoveredTerritory)?.name} Territory
                    </p>
                    <p className="text-gray-400 text-sm">Click to view details</p>
                  </div>
                )}
              </div>
              
              <div className="lg:w-72">
                <h3 className="text-lg font-display font-bold text-white mb-4">Territories</h3>
                <div className="space-y-2">
                  {TERRITORIES.map((territory) => (
                    <button
                      key={territory.id}
                      onClick={() => setSelectedTerritory(territory)}
                      onMouseEnter={() => setHoveredTerritory(territory.id)}
                      onMouseLeave={() => setHoveredTerritory(null)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left ${
                        selectedTerritory?.id === territory.id
                          ? 'bg-amber-900/40 border-amber-500 shadow-lg'
                          : hoveredTerritory === territory.id
                          ? 'bg-stone-700/50 border-stone-600'
                          : 'bg-stone-800/50 border-stone-700 hover:border-stone-600'
                      }`}
                      data-testid={`button-territory-${territory.id}`}
                    >
                      <div 
                        className="w-4 h-4 rounded-full flex-shrink-0 ring-2 ring-white/20"
                        style={{ backgroundColor: territory.color }}
                      />
                      <span className="text-white font-medium text-sm">{territory.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {selectedTerritory && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-stone-900/90 rounded-xl border-2 p-6 mb-8"
                style={{ borderColor: selectedTerritory.color }}
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-10 h-10 rounded-full ring-4 ring-white/20"
                      style={{ backgroundColor: selectedTerritory.color }}
                    />
                    <div>
                      <h2 className="text-2xl font-display font-bold text-white">
                        {selectedTerritory.name} Territory
                      </h2>
                      <p className="text-gray-400 text-sm">FCF Territory Region</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedTerritory(null)}
                    className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-stone-800/50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <MapPin className="w-5 h-5 text-amber-500" />
                      <p className="text-gray-400 text-sm font-medium">States Included</p>
                    </div>
                    <p className="text-white text-lg">{selectedTerritory.states}</p>
                  </div>
                  <div className="bg-stone-800/50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Users className="w-5 h-5 text-amber-500" />
                      <p className="text-gray-400 text-sm font-medium">Chapters</p>
                    </div>
                    <p className="text-white">Contact territory for chapter info</p>
                  </div>
                  <div className="bg-stone-800/50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Mail className="w-5 h-5 text-amber-500" />
                      <p className="text-gray-400 text-sm font-medium">Contact</p>
                    </div>
                    <a href="https://nationalfcf.com" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:text-amber-300 underline">
                      nationalfcf.com
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!user ? (
            <div className="bg-stone-900/80 border border-stone-700 rounded-xl p-8 max-w-2xl mx-auto">
              <h3 className="text-xl font-display font-bold text-white mb-4 text-center">Your Next Step</h3>
              <p className="text-stone-400 text-center mb-6">Ready to get involved? Here's how to continue:</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/about">
                  <Button variant="outline" className="border-stone-600 text-stone-300 hover:bg-stone-800 w-full sm:w-auto" data-testid="button-about-fcf-chapters">
                    <BookOpen className="w-4 h-4 mr-2" />
                    About FCF
                  </Button>
                </Link>
                <Link href="/trail?preview=true">
                  <Button variant="outline" className="border-amber-700 text-amber-400 hover:bg-amber-900/20 w-full sm:w-auto" data-testid="button-explore-trail-chapters">
                    <Compass className="w-4 h-4 mr-2" />
                    Explore the Trail
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="bg-green-700 hover:bg-green-600 text-white w-full sm:w-auto" data-testid="button-join-chapters">
                    <LogIn className="w-4 h-4 mr-2" />
                    Join / Login
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-stone-900/80 border border-amber-700/30 rounded-xl p-6 max-w-md mx-auto text-center">
              <p className="text-stone-400 mb-4">Continue your FCF journey:</p>
              {isLeader ? (
                <Link href="/service-tracker">
                  <Button className="bg-amber-700 hover:bg-amber-600 text-white" data-testid="button-leader-tools-chapters">
                    <ClipboardList className="w-4 h-4 mr-2" />
                    Go to Leader Tools
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              ) : (
                <Link href="/trail">
                  <Button className="bg-amber-700 hover:bg-amber-600 text-white" data-testid="button-my-trail-chapters">
                    <Compass className="w-4 h-4 mr-2" />
                    Go to My Trail
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
