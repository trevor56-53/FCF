import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Link } from "wouter";
import { Lock, Check, ChevronRight, BookOpen, MapPin, LogIn, Compass, ClipboardList } from "lucide-react";
import { advancementMaps } from "@/config/advancementMaps";
import heroImage from "@assets/generated_images/dark_forest_campfire_scene_with_rugged_atmosphere.png";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { canAccess } from "@shared/permissions";
import { useQuery } from "@tanstack/react-query";

type MapKey = "frontiersman" | "buckskin" | "wilderness";

export default function Trail() {
  const { user } = useAuth();
  const userLevel = user?.role ?? 1;
  const isLeader = canAccess(userLevel, "CHAPTER_DASHBOARD");

  // Fetch all trail progress from database
  const { data: allProgress } = useQuery<Record<string, string[]>>({
    queryKey: ["/api/trail-progress"],
    queryFn: async () => {
      const res = await fetch("/api/trail-progress", { credentials: "include" });
      if (!res.ok) return {};
      return res.json();
    },
    enabled: !!user
  });

  function isMapComplete(mapKey: MapKey): boolean {
    const progress = allProgress?.[mapKey] || [];
    const map = advancementMaps[mapKey];
    const allSubItems = map.steps.flatMap(s => s.subItems.map(sub => sub.id));
    return allSubItems.every(id => progress.includes(id));
  }

  function isMapUnlocked(mapKey: MapKey): boolean {
    const map = advancementMaps[mapKey];
    if (!map.gate) return true;
    return isMapComplete(map.gate.requiresAchievement as MapKey);
  }

  function getCompletedCount(mapKey: MapKey): number {
    const progress = allProgress?.[mapKey] || [];
    return progress.length;
  }

  function getTotalSubItems(mapKey: MapKey): number {
    const map = advancementMaps[mapKey];
    return map.steps.flatMap(s => s.subItems).length;
  }

  const maps: MapKey[] = ["frontiersman", "buckskin", "wilderness"];

  return (
    <AppLayout>
      <section className="relative h-[30vh] min-h-[250px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={heroImage} alt="Forest Trail" className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
        </div>
        <div className="relative z-10 text-center container mx-auto px-6">
          <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-1">Trail of the Grizzly</h1>
          <p className="text-2xl text-amber-400 font-display mb-2">Main Story</p>
          <p className="text-lg text-primary font-serif italic">Choose your advancement path</p>
          {!user && (
            <div className="mt-4 inline-flex items-center gap-2 bg-amber-900/30 text-amber-500 px-4 py-2 rounded-full border border-amber-900/50 text-sm">
              <Lock className="w-4 h-4" />
              <span>Login required to track progress</span>
            </div>
          )}
        </div>
      </section>

      <section className="py-12 bg-background min-h-[60vh]">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {maps.map((mapKey) => {
              const map = advancementMaps[mapKey];
              const unlocked = isMapUnlocked(mapKey);
              const complete = isMapComplete(mapKey);
              const completedCount = getCompletedCount(mapKey);
              const totalItems = getTotalSubItems(mapKey);

              return (
                <Link key={mapKey} href={user ? `/trail/${mapKey}` : `/trail/${mapKey}?preview=true`}>
                  <div
                    className={`relative rounded-xl overflow-hidden border-2 transition-all duration-300 cursor-pointer group ${
                      complete ? "border-green-600 shadow-[0_0_20px_rgba(34,197,94,0.3)]" :
                      unlocked ? "border-amber-700 hover:border-amber-500 hover:shadow-lg" :
                      "border-gray-700 opacity-60"
                    }`}
                    data-testid={`card-trail-${mapKey}`}
                  >
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={map.bg}
                        alt={map.title}
                        className={`w-full h-full object-cover transition-transform duration-500 ${unlocked ? "group-hover:scale-110" : "grayscale"}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                      {!unlocked && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <Lock className="w-12 h-12 text-gray-400" />
                        </div>
                      )}

                      {complete && (
                        <div className="absolute top-3 right-3 bg-green-600 rounded-full p-2">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      )}

                      {!user && (
                        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md rounded-full px-3 py-1 flex items-center gap-2 border border-white/10">
                          <Lock className="w-3 h-3 text-amber-500" />
                          <span className="text-[10px] font-bold text-white uppercase tracking-wider">Preview</span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 bg-[#1a1410]">
                      <h3 className="text-xl font-display font-bold text-white mb-1">{map.title}</h3>
                      <p className="text-sm text-amber-500 mb-3">{map.theme}</p>

                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-400">
                          {completedCount} / {totalItems} items
                        </div>
                        <div className="h-2 flex-1 mx-3 bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${complete ? "bg-green-500" : "bg-amber-500"}`}
                            style={{ width: `${totalItems > 0 ? (completedCount / totalItems) * 100 : 0}%` }}
                          />
                        </div>
                        <ChevronRight className={`w-5 h-5 ${unlocked ? "text-amber-500" : "text-gray-600"}`} />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-500 text-sm max-w-xl mx-auto">
              Complete each trail in order to unlock the next level. Your progress is saved automatically.
            </p>
          </div>

          {!user ? (
            <div className="mt-12 bg-stone-900/80 border border-stone-700 rounded-xl p-8 max-w-2xl mx-auto">
              <h3 className="text-xl font-display font-bold text-white mb-4 text-center">Your Next Step</h3>
              <p className="text-stone-400 text-center mb-6">Ready to start your adventure? Here's how to continue:</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/about">
                  <Button variant="outline" className="border-stone-600 text-stone-300 hover:bg-stone-800 w-full sm:w-auto" data-testid="button-about-fcf-trail">
                    <BookOpen className="w-4 h-4 mr-2" />
                    About FCF
                  </Button>
                </Link>
                <Link href="/chapters?preview=true">
                  <Button variant="outline" className="border-amber-700 text-amber-400 hover:bg-amber-900/20 w-full sm:w-auto" data-testid="button-find-chapter-trail">
                    <MapPin className="w-4 h-4 mr-2" />
                    Find a Chapter
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="bg-green-700 hover:bg-green-600 text-white w-full sm:w-auto" data-testid="button-join-trail">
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
                  <Button className="bg-amber-700 hover:bg-amber-600 text-white" data-testid="button-leader-tools-trail">
                    <ClipboardList className="w-4 h-4 mr-2" />
                    Go to Leader Tools
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              ) : (
                <Link href="/trail/frontiersman">
                  <Button className="bg-amber-700 hover:bg-amber-600 text-white" data-testid="button-start-trail-logged">
                    <Compass className="w-4 h-4 mr-2" />
                    Start My Trail
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </AppLayout>
  );
}
