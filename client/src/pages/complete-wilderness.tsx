import { useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, MapPin, Trophy, Star } from "lucide-react";
import confetti from "canvas-confetti";
import wildernessMap from "@assets/generated_images/wilderness_mountain_trail_map.png";

export default function CompleteWilderness() {
  useEffect(() => {
    const duration = 3000;
    const end = Date.now() + duration;
    
    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#fbbf24', '#f59e0b', '#d97706']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#fbbf24', '#f59e0b', '#d97706']
      });
      
      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  return (
    <AppLayout>
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6">
        <div className="max-w-lg w-full text-center">
          <div className="relative mb-8">
            <div className="w-40 h-40 mx-auto rounded-full overflow-hidden border-4 border-yellow-500 shadow-[0_0_40px_rgba(234,179,8,0.6)]">
              <img src={wildernessMap} alt="Wilderness" className="w-full h-full object-cover" />
            </div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-yellow-500 rounded-full p-4 shadow-lg">
              <Star className="w-8 h-8 text-black" />
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-display font-bold text-yellow-400 mb-6 uppercase tracking-wide">
            Wilderness Complete
          </h1>

          <p className="text-lg text-gray-300 mb-4 leading-relaxed">
            You have reached the highest level of the Trail and now serve as a leader and mentor to others.
          </p>
          
          <p className="text-sm text-amber-500 mb-10 font-display uppercase tracking-widest">
            Welcome to the Brotherhood, Wilderness Frontiersman
          </p>

          <div className="space-y-4">
            <Link href="/dashboard">
              <Button 
                className="w-full py-6 text-lg bg-yellow-600 hover:bg-yellow-500 text-black font-bold uppercase tracking-widest shadow-lg"
                data-testid="button-view-progress"
              >
                <LayoutDashboard className="w-5 h-5 mr-2" />
                View My Progress
              </Button>
            </Link>
            <Link href="/trail">
              <Button 
                variant="outline" 
                className="w-full py-6 text-lg border-gray-600 text-gray-300 hover:bg-gray-800 font-bold uppercase tracking-widest"
                data-testid="button-back-trail"
              >
                <MapPin className="w-5 h-5 mr-2" />
                Back to Trail
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
