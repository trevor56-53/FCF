import { useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, MapPin, Trophy } from "lucide-react";
import confetti from "canvas-confetti";
import frontiersmanMap from "@assets/generated_images/frontiersman_valley_trail_map.png";

export default function CompleteFrontiersman() {
  useEffect(() => {
    confetti({ particleCount: 200, spread: 120, origin: { y: 0.3 } });
    setTimeout(() => {
      confetti({ particleCount: 100, spread: 80, origin: { x: 0.2, y: 0.5 } });
    }, 500);
    setTimeout(() => {
      confetti({ particleCount: 100, spread: 80, origin: { x: 0.8, y: 0.5 } });
    }, 1000);
  }, []);

  return (
    <AppLayout>
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6">
        <div className="max-w-lg w-full text-center">
          <div className="relative mb-8">
            <div className="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.5)]">
              <img src={frontiersmanMap} alt="Frontiersman" className="w-full h-full object-cover" />
            </div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-green-600 rounded-full p-3 shadow-lg">
              <Trophy className="w-6 h-6 text-white" />
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-display font-bold text-green-400 mb-6 uppercase tracking-wide">
            Frontiersman Complete
          </h1>

          <p className="text-lg text-gray-300 mb-10 leading-relaxed">
            You have taken your first step on the Trail and proven your readiness to begin the FCF journey.
          </p>

          <div className="space-y-4">
            <Link href="/trail/buckskin">
              <Button 
                className="w-full py-6 text-lg bg-amber-700 hover:bg-amber-600 text-white font-bold uppercase tracking-widest shadow-lg"
                data-testid="button-go-buckskin"
              >
                <MapPin className="w-5 h-5 mr-2" />
                Go to Buckskin Map
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/trail">
              <Button 
                variant="outline" 
                className="w-full py-6 text-lg border-gray-600 text-gray-300 hover:bg-gray-800 font-bold uppercase tracking-widest"
                data-testid="button-back-trail"
              >
                Back to Trail
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
