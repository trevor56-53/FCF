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

const TERRITORIES = [
  { id: "voyagers", name: "Voyagers", color: "#E53935", states: "MN, WI, IL, IN, OH, MI" },
  { id: "mountainmen", name: "Mountainmen", color: "#2E7D32", states: "WA, OR, CA, NV, AZ, HI" },
  { id: "colonials", name: "Colonials", color: "#1565C0", states: "ME, NH, VT, MA, RI, CT, NY, NJ, PA, DE, MD, DC" },
  { id: "trappers", name: "Trappers", color: "#E57373", states: "MT, ID, WY, UT, CO, AK" },
  { id: "riflemen", name: "Riflemen", color: "#9E9E9E", states: "VA, WV, NC, SC, GA, FL" },
  { id: "rivermen", name: "Rivermen", color: "#4FC3F7", states: "LA, MS, AL, TN, KY, AR" },
  { id: "explorers", name: "Explorers", color: "#FDD835", states: "ND, SD, NE, KS, IA, MO" },
  { id: "plainsmen", name: "Plainsmen", color: "#8D6E63", states: "NM, TX, OK" },
];

export default function ChaptersPage() {
  const { user } = useAuth();
  const userLevel = user?.role ?? 1;
  const isLeader = canAccess(userLevel, "CHAPTER_DASHBOARD");
  const [selectedTerritory, setSelectedTerritory] = useState<typeof TERRITORIES[0] | null>(null);
  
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
              Explore the FCF territories across the nation. Click a territory to view details.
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
              <div className="flex-1">
                <img 
                  src={territoryMap} 
                  alt="FCF Territory Map" 
                  className="w-full rounded-lg shadow-lg"
                  data-testid="img-territory-map"
                />
              </div>
              
              <div className="lg:w-80">
                <h3 className="text-lg font-display font-bold text-white mb-4">Select a Territory</h3>
                <div className="space-y-2">
                  {TERRITORIES.map((territory) => (
                    <button
                      key={territory.id}
                      onClick={() => setSelectedTerritory(territory)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left ${
                        selectedTerritory?.id === territory.id
                          ? 'bg-amber-900/40 border-amber-600'
                          : 'bg-stone-800/50 border-stone-700 hover:border-amber-700'
                      }`}
                      data-testid={`button-territory-${territory.id}`}
                    >
                      <div 
                        className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: territory.color }}
                      />
                      <span className="text-white font-medium">{territory.name}</span>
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
                className="bg-stone-900/80 rounded-xl border border-amber-700/30 p-6 mb-8"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-6 h-6 rounded-full"
                      style={{ backgroundColor: selectedTerritory.color }}
                    />
                    <h2 className="text-2xl font-display font-bold text-white">
                      {selectedTerritory.name} Territory
                    </h2>
                  </div>
                  <button
                    onClick={() => setSelectedTerritory(null)}
                    className="p-2 text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-amber-500 mt-0.5" />
                    <div>
                      <p className="text-gray-400 text-sm">States</p>
                      <p className="text-white">{selectedTerritory.states}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-amber-500 mt-0.5" />
                    <div>
                      <p className="text-gray-400 text-sm">Chapters</p>
                      <p className="text-white">Contact territory for chapter info</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-amber-500 mt-0.5" />
                    <div>
                      <p className="text-gray-400 text-sm">Contact</p>
                      <p className="text-white">Visit nationalfcf.com</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!user ? (
            <div className="mt-12 bg-stone-900/80 border border-stone-700 rounded-xl p-8 max-w-2xl mx-auto">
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
            <div className="mt-12 bg-stone-900/80 border border-amber-700/30 rounded-xl p-6 max-w-md mx-auto text-center">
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
