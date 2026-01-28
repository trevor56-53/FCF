import { Link } from "wouter";
import AppLayout from "@/components/AppLayout";
import DetailedTerritoryMap from "@/components/DetailedTerritoryMap";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";
import { useAuth } from "@/hooks/use-auth";
import { Lock, BookOpen, Compass, LogIn, ChevronRight, LayoutDashboard, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canAccess } from "@shared/permissions";

export default function ChaptersPage() {
  const { user } = useAuth();
  const userLevel = user?.role ?? 1;
  const isLeader = canAccess(userLevel, "CHAPTER_DASHBOARD");
  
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
              Explore the FCF territories across the nation. Select a region to view details.
            </p>
            {!user && (
              <div className="mt-6 inline-flex items-center gap-2 bg-amber-900/30 text-amber-500 px-4 py-2 rounded-full border border-amber-900/50 text-sm">
                <Lock className="w-4 h-4" />
                <span>Login required to join a chapter or request approval</span>
              </div>
            )}
          </div>

          <DetailedTerritoryMap />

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
