import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Lock, MapPin, X, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import mapImage from "@assets/trail-map.png";

interface TrapperLevel {
  id: string;
  title: string;
  pointsMin: number;
  pointsMax: number | null;
  description: string;
  verse: string;
  verseRef: string;
  position: { top: number; left: number };
}

const TRAPPER_LEVELS: TrapperLevel[] = [
  {
    id: "company",
    title: "Company Trapper",
    pointsMin: 20,
    pointsMax: 50,
    description: "Faithful Service - Begin your service journey with the Company Trappers. Log your hours and serve others.",
    verse: "He who is faithful in little is faithful in much.",
    verseRef: "Luke 16:10",
    position: { top: 35, left: 18 }
  },
  {
    id: "bourgeois",
    title: "Bourgeois Trapper",
    pointsMin: 60,
    pointsMax: 100,
    description: "Responsibility & Stewardship - Prove your faithfulness through continued service and leadership.",
    verse: "It is required that those who have been given a trust must prove faithful.",
    verseRef: "1 Cor. 4:2",
    position: { top: 52, left: 48 }
  },
  {
    id: "free",
    title: "Free Trapper",
    pointsMin: 120,
    pointsMax: 155,
    description: "Commitment & Perseverance - Demonstrate unwavering dedication to service and the FCF brotherhood.",
    verse: "Let us not grow weary in doing good, for at the proper time we will reap a harvest.",
    verseRef: "Gal. 6:9",
    position: { top: 22, left: 72 }
  },
  {
    id: "numbered",
    title: "Numbered Free Trapper",
    pointsMin: 150,
    pointsMax: null,
    description: "Legacy & Mentorship - Entrust to reliable people who will also be qualified to teach others. +30 points per level.",
    verse: "Entrust to reliable people who will also be qualified to teach others.",
    verseRef: "2 Tim. 2:2",
    position: { top: 72, left: 75 }
  }
];

interface Props {
  approvedPoints: number;
  currentLevel: string;
  nextAt: number;
}

export const TrappersBrigadeMap = ({ approvedPoints, currentLevel, nextAt }: Props) => {
  const [selectedLevel, setSelectedLevel] = useState<TrapperLevel | null>(null);

  const getLevelStatus = (level: TrapperLevel): "locked" | "current" | "completed" => {
    if (approvedPoints >= level.pointsMin) {
      if (level.pointsMax === null || approvedPoints < level.pointsMax + 30) {
        if (level.id === "numbered" && approvedPoints >= 150) return "current";
        if (approvedPoints < (level.pointsMax || level.pointsMin + 30)) return "current";
      }
      return "completed";
    }
    return "locked";
  };

  const getPointsToNext = (level: TrapperLevel): number => {
    if (approvedPoints >= level.pointsMin) return 0;
    return level.pointsMin - approvedPoints;
  };

  return (
    <div className="relative w-full">
      {/* Map Container */}
      <div className="relative w-full shadow-2xl rounded-xl overflow-hidden border-4 border-[#3a2718]">
        {/* Background Image - Trappers Brigade Trail Map */}
        <img 
          src={mapImage} 
          alt="Trappers Brigade Trail Map" 
          className="w-full h-auto block"
        />

        {/* Stepping Stone Markers */}
        {TRAPPER_LEVELS.map((level) => {
          const status = getLevelStatus(level);
          const pointsNeeded = getPointsToNext(level);
          
          let markerStyle = "bg-gray-800 border-gray-600 text-gray-400";
          if (status === "completed") {
            markerStyle = "bg-green-600 border-green-400 text-white shadow-[0_0_20px_rgba(34,197,94,0.7)]";
          } else if (status === "current") {
            markerStyle = "bg-amber-600 border-amber-400 text-white animate-pulse shadow-[0_0_20px_rgba(245,158,11,0.7)]";
          }

          return (
            <button
              key={level.id}
              onClick={() => setSelectedLevel(level)}
              className={`
                absolute w-10 h-10 md:w-14 md:h-14 rounded-full border-3 md:border-4 flex items-center justify-center z-30
                transition-all duration-300 hover:scale-110 -translate-x-1/2 -translate-y-1/2 cursor-pointer
                ${markerStyle}
              `}
              style={{ top: `${level.position.top}%`, left: `${level.position.left}%` }}
              data-testid={`trapper-marker-${level.id}`}
            >
              {status === "completed" ? (
                <Check className="w-5 h-5 md:w-7 md:h-7" />
              ) : status === "current" ? (
                <Star className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <Lock className="w-4 h-4 md:w-5 md:h-5" />
              )}
            </button>
          );
        })}

        {/* Level Labels */}
        {TRAPPER_LEVELS.map((level) => {
          const status = getLevelStatus(level);
          const pointsNeeded = getPointsToNext(level);
          
          return (
            <div
              key={`label-${level.id}`}
              className="absolute z-20 pointer-events-none"
              style={{ top: `${level.position.top + 8}%`, left: `${level.position.left}%`, transform: 'translateX(-50%)' }}
            >
              <div className={`px-2 py-1 rounded-sm text-[10px] md:text-xs font-bold uppercase tracking-wider shadow-lg whitespace-nowrap
                ${status === "completed" ? "bg-green-900/90 text-green-300 border border-green-700" :
                  status === "current" ? "bg-amber-900/90 text-amber-300 border border-amber-700" :
                  "bg-stone-900/90 text-stone-400 border border-stone-700"}
              `}>
                {status === "locked" && pointsNeeded > 0 ? (
                  <span>{pointsNeeded} pts needed</span>
                ) : status === "current" ? (
                  <span>Current Level</span>
                ) : (
                  <span>Completed!</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Level Detail Modal */}
      <AnimatePresence>
        {selectedLevel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedLevel(null)}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#2a1e16] border-2 border-[#5c4033] p-6 rounded-lg max-w-md w-full shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedLevel(null)}
                className="absolute top-2 right-2 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className={`p-2 rounded-full ${
                  getLevelStatus(selectedLevel) === "completed" ? "bg-green-900/50" :
                  getLevelStatus(selectedLevel) === "current" ? "bg-amber-900/50" : "bg-gray-800"
                }`}>
                  {getLevelStatus(selectedLevel) === "completed" ? (
                    <Check className="w-6 h-6 text-green-400" />
                  ) : getLevelStatus(selectedLevel) === "current" ? (
                    <Star className="w-6 h-6 text-amber-400" />
                  ) : (
                    <Lock className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-display font-bold text-amber-400 uppercase tracking-wider">
                    {selectedLevel.title}
                  </h3>
                  <p className="text-sm text-stone-400">
                    {selectedLevel.pointsMax ? `${selectedLevel.pointsMin}-${selectedLevel.pointsMax} Points` : `${selectedLevel.pointsMin}+ Points`}
                  </p>
                </div>
              </div>

              <p className="text-gray-300 font-serif mb-4 leading-relaxed">
                {selectedLevel.description}
              </p>

              <div className="bg-black/30 rounded p-4 mb-4 border border-amber-900/30">
                <p className="text-amber-200 font-serif italic mb-1">"{selectedLevel.verse}"</p>
                <p className="text-amber-500 text-sm font-bold">— {selectedLevel.verseRef}</p>
              </div>

              <div className="flex items-center justify-between p-3 bg-stone-800/50 rounded border border-stone-700">
                <span className="text-stone-300">Your Points:</span>
                <span className="text-xl font-bold text-amber-400">{approvedPoints}</span>
              </div>

              {getLevelStatus(selectedLevel) === "locked" && (
                <div className="mt-4 p-3 bg-red-900/20 rounded border border-red-900/30">
                  <div className="flex items-center gap-2 text-red-300">
                    <ArrowRight className="w-4 h-4" />
                    <span className="font-semibold">{getPointsToNext(selectedLevel)} more points needed</span>
                  </div>
                </div>
              )}

              <Button
                onClick={() => setSelectedLevel(null)}
                className="w-full mt-4 bg-amber-700 hover:bg-amber-600 text-white"
              >
                Close
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
