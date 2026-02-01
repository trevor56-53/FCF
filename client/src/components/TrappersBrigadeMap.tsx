import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Lock, Star, ChevronDown, ChevronUp, Trophy, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TrapperLevel {
  id: string;
  title: string;
  pointsMin: number;
  pointsMax: number | null;
  description: string;
  verse: string;
  verseRef: string;
  color: string;
  icon: string;
}

const TRAPPER_LEVELS: TrapperLevel[] = [
  {
    id: "numbered",
    title: "Numbered Free Trapper",
    pointsMin: 150,
    pointsMax: null,
    description: "Legacy & Mentorship - Entrust to reliable people who will also be qualified to teach others. +30 points per level.",
    verse: "Entrust to reliable people who will also be qualified to teach others.",
    verseRef: "2 Tim. 2:2",
    color: "from-purple-600 to-purple-800",
    icon: "🏆"
  },
  {
    id: "free",
    title: "Free Trapper",
    pointsMin: 120,
    pointsMax: 149,
    description: "Commitment & Perseverance - Demonstrate unwavering dedication to service and the FCF brotherhood.",
    verse: "Let us not grow weary in doing good, for at the proper time we will reap a harvest.",
    verseRef: "Gal. 6:9",
    color: "from-blue-600 to-blue-800",
    icon: "⭐"
  },
  {
    id: "bourgeois",
    title: "Bourgeois Trapper",
    pointsMin: 60,
    pointsMax: 119,
    description: "Responsibility & Stewardship - Prove your faithfulness through continued service and leadership.",
    verse: "It is required that those who have been given a trust must prove faithful.",
    verseRef: "1 Cor. 4:2",
    color: "from-amber-600 to-amber-800",
    icon: "🔥"
  },
  {
    id: "company",
    title: "Company Trapper",
    pointsMin: 20,
    pointsMax: 59,
    description: "Faithful Service - Begin your service journey with the Company Trappers. Log your hours and serve others.",
    verse: "He who is faithful in little is faithful in much.",
    verseRef: "Luke 16:10",
    color: "from-green-600 to-green-800",
    icon: "🌲"
  },
  {
    id: "starting",
    title: "Starting Out",
    pointsMin: 0,
    pointsMax: 19,
    description: "Every journey begins with a single step. Start logging your service hours to begin your Trappers Brigade adventure.",
    verse: "Commit to the Lord whatever you do, and he will establish your plans.",
    verseRef: "Prov. 16:3",
    color: "from-stone-600 to-stone-800",
    icon: "🏕️"
  }
];

interface Props {
  approvedPoints: number;
  currentLevel: string;
  nextAt: number;
}

export const TrappersBrigadeMap = ({ approvedPoints, currentLevel, nextAt }: Props) => {
  const [expandedLevel, setExpandedLevel] = useState<string | null>(null);

  const getLevelStatus = (level: TrapperLevel): "locked" | "current" | "completed" => {
    if (approvedPoints >= level.pointsMin) {
      if (level.pointsMax === null || approvedPoints <= level.pointsMax) {
        return "current";
      }
      return "completed";
    }
    return "locked";
  };

  const getPointsToNext = (level: TrapperLevel): number => {
    if (approvedPoints >= level.pointsMin) return 0;
    return level.pointsMin - approvedPoints;
  };

  const toggleExpand = (id: string) => {
    setExpandedLevel(expandedLevel === id ? null : id);
  };

  return (
    <div className="relative w-full max-w-lg mx-auto">
      {/* Points Display Header */}
      <div className="text-center mb-6 p-4 bg-gradient-to-r from-amber-900/40 to-stone-900/40 rounded-xl border border-amber-700/30">
        <div className="text-sm text-stone-400 uppercase tracking-wider mb-1">Your Service Points</div>
        <div className="text-4xl font-bold text-amber-400 font-display">{approvedPoints}</div>
        {nextAt > approvedPoints && (
          <div className="text-sm text-stone-500 mt-1">
            <Target className="w-4 h-4 inline mr-1" />
            {nextAt - approvedPoints} more to next level
          </div>
        )}
      </div>

      {/* Vertical Trail */}
      <div className="relative">
        {/* Trail Line */}
        <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-purple-600 via-amber-600 to-stone-600 rounded-full" />
        
        {/* Level Nodes */}
        <div className="space-y-4">
          {TRAPPER_LEVELS.map((level, index) => {
            const status = getLevelStatus(level);
            const pointsNeeded = getPointsToNext(level);
            const isExpanded = expandedLevel === level.id;
            
            return (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                {/* Node Marker */}
                <button
                  onClick={() => toggleExpand(level.id)}
                  className={`
                    absolute left-4 w-9 h-9 rounded-full border-4 flex items-center justify-center z-10
                    transition-all duration-300 hover:scale-110 cursor-pointer
                    ${status === "completed" 
                      ? "bg-green-600 border-green-400 shadow-[0_0_15px_rgba(34,197,94,0.6)]" 
                      : status === "current" 
                        ? "bg-amber-600 border-amber-400 animate-pulse shadow-[0_0_15px_rgba(245,158,11,0.6)]"
                        : "bg-stone-700 border-stone-500"
                    }
                  `}
                  data-testid={`trapper-node-${level.id}`}
                >
                  {status === "completed" ? (
                    <Check className="w-5 h-5 text-white" />
                  ) : status === "current" ? (
                    <Star className="w-5 h-5 text-white" />
                  ) : (
                    <Lock className="w-4 h-4 text-stone-400" />
                  )}
                </button>

                {/* Level Card */}
                <div
                  className={`
                    ml-16 rounded-xl border-2 overflow-hidden transition-all duration-300
                    ${status === "completed" 
                      ? "border-green-600/50 bg-gradient-to-r from-green-900/30 to-stone-900/50" 
                      : status === "current" 
                        ? "border-amber-600/50 bg-gradient-to-r from-amber-900/30 to-stone-900/50 shadow-lg shadow-amber-900/20"
                        : "border-stone-700/50 bg-stone-900/30 opacity-70"
                    }
                  `}
                >
                  {/* Card Header */}
                  <button
                    onClick={() => toggleExpand(level.id)}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                    data-testid={`trapper-card-${level.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{level.icon}</span>
                      <div>
                        <h3 className={`font-display font-bold uppercase tracking-wide text-sm md:text-base ${
                          status === "completed" ? "text-green-300" :
                          status === "current" ? "text-amber-300" : "text-stone-400"
                        }`}>
                          {level.title}
                        </h3>
                        <p className="text-xs text-stone-500">
                          {level.pointsMax ? `${level.pointsMin}–${level.pointsMax} points` : `${level.pointsMin}+ points`}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {status === "locked" && pointsNeeded > 0 && (
                        <span className="text-xs bg-stone-800 text-stone-400 px-2 py-1 rounded-full">
                          {pointsNeeded} pts away
                        </span>
                      )}
                      {status === "current" && (
                        <span className="text-xs bg-amber-900/50 text-amber-300 px-2 py-1 rounded-full border border-amber-700/50">
                          Current
                        </span>
                      )}
                      {status === "completed" && (
                        <span className="text-xs bg-green-900/50 text-green-300 px-2 py-1 rounded-full border border-green-700/50">
                          Earned
                        </span>
                      )}
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-stone-500" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-stone-500" />
                      )}
                    </div>
                  </button>

                  {/* Expandable Details */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 space-y-3 border-t border-stone-700/50 pt-3">
                          <p className="text-stone-300 text-sm leading-relaxed">
                            {level.description}
                          </p>
                          
                          <div className="bg-black/30 rounded-lg p-3 border border-amber-900/20">
                            <p className="text-amber-200/80 text-sm italic">"{level.verse}"</p>
                            <p className="text-amber-500/70 text-xs mt-1 font-semibold">— {level.verseRef}</p>
                          </div>

                          {status === "locked" && (
                            <div className="flex items-center gap-2 text-sm">
                              <div className="flex-1 bg-stone-800 rounded-full h-2 overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-amber-600 to-amber-500 transition-all duration-500"
                                  style={{ width: `${Math.min(100, (approvedPoints / level.pointsMin) * 100)}%` }}
                                />
                              </div>
                              <span className="text-stone-400 text-xs whitespace-nowrap">
                                {approvedPoints}/{level.pointsMin}
                              </span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bottom Legend */}
      <div className="mt-6 p-3 bg-stone-900/50 rounded-lg border border-stone-700/50">
        <div className="flex flex-wrap justify-center gap-4 text-xs text-stone-400">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-green-600 border-2 border-green-400" />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-amber-600 border-2 border-amber-400" />
            <span>Current</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-stone-700 border-2 border-stone-500" />
            <span>Locked</span>
          </div>
        </div>
      </div>
    </div>
  );
};
