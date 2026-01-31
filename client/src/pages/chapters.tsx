import { Link } from "wouter";
import { useState } from "react";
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
}

const TERRITORIES: Territory[] = [
  { id: "voyagers", name: "Voyagers", color: "#E53935", states: "MN, WI, IL, IN, OH, MI" },
  { id: "mountainmen", name: "Mountainmen", color: "#1B5E20", states: "WA, OR, CA, NV, AZ, HI" },
  { id: "colonials", name: "Colonials", color: "#1565C0", states: "ME, NH, VT, MA, RI, CT, NY, NJ, PA, DE, MD, DC" },
  { id: "trappers", name: "Trappers", color: "#E57373", states: "MT, ID, WY, UT, CO, AK" },
  { id: "riflemen", name: "Riflemen", color: "#9E9E9E", states: "VA, WV, NC, SC, GA, FL" },
  { id: "rivermen", name: "Rivermen", color: "#81D4FA", states: "LA, MS, AL, TN, KY, AR" },
  { id: "explorers", name: "Explorers", color: "#FFEB3B", states: "ND, SD, NE, KS, IA, MO" },
  { id: "plainsmen", name: "Plainsmen", color: "#8D6E63", states: "NM, TX, OK" },
];

export default function ChaptersPage() {
  const { user } = useAuth();
  const userLevel = user?.role ?? 1;
  const isLeader = canAccess(userLevel, "CHAPTER_DASHBOARD");
  const [selectedTerritory, setSelectedTerritory] = useState<Territory | null>(null);
  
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
              Explore the FCF territories across the nation. Select a territory to view details.
            </p>
            {!user && (
              <div className="mt-6 inline-flex items-center gap-2 bg-amber-900/30 text-amber-500 px-4 py-2 rounded-full border border-amber-900/50 text-sm">
                <Lock className="w-4 h-4" />
                <span>Login required to join a chapter or request approval</span>
              </div>
            )}
          </div>

          <div className="bg-stone-900/60 rounded-xl border border-stone-700 overflow-hidden mb-8">
            <div className="p-4 lg:p-6">
              <img 
                src={territoryMap} 
                alt="FCF Territory Map" 
                className="w-full rounded-lg"
                data-testid="img-territory-map"
              />
            </div>
            
            <div className="border-t border-stone-700 bg-stone-800/50 p-4">
              <div className="flex flex-wrap justify-center gap-3">
                {TERRITORIES.map((territory) => (
                  <button
                    key={territory.id}
                    onClick={() => setSelectedTerritory(selectedTerritory?.id === territory.id ? null : territory)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${
                      selectedTerritory?.id === territory.id
                        ? 'bg-white/10 border-white/40 shadow-lg scale-105'
                        : 'bg-stone-800/80 border-stone-600 hover:border-white/30 hover:bg-stone-700/80'
                    }`}
                    data-testid={`button-territory-${territory.id}`}
                  >
                    <div 
                      className="w-4 h-4 rounded-sm border border-black/30"
                      style={{ backgroundColor: territory.color }}
                    />
                    <span className="text-white text-sm font-medium">{territory.name}</span>
                  </button>
                ))}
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
                      className="w-10 h-10 rounded-lg border-2 border-black/30"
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
                    data-testid="button-close-territory"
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
