
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Lock, Info, X, MapPin, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import mapImage from "@assets/generated_images/detailed_vertical_fantasy_map_with_river_waterfalls_and_three_distinct_regions.png";
import confetti from "canvas-confetti";

// --- Types ---
type StepStatus = "locked" | "open" | "completed";

interface TrailStep {
  id: string;
  title: string;
  description: string;
  level: "frontiersman" | "buckskin" | "wilderness";
  position: { top: number; left: number }; // Percentage coordinates
}

// --- Data ---
const TRAIL_STEPS: TrailStep[] = [
  // Frontiersman (Bottom Right - Start)
  {
    id: "f1",
    title: "Age Requirement Met",
    description: "Be at least 11 years old and a graduate of the 5th grade.",
    level: "frontiersman",
    position: { top: 92, left: 75 }
  },
  {
    id: "f2",
    title: "Frontier Adventure Completed",
    description: "Complete the Frontier Adventure event.",
    level: "frontiersman",
    position: { top: 88, left: 85 }
  },
  {
    id: "f3",
    title: "Active in Chartered Outpost",
    description: "Be an active member in a chartered outpost.",
    level: "frontiersman",
    position: { top: 85, left: 60 }
  },
  {
    id: "f4",
    title: "Camping Merit Earned",
    description: "Earn the Camping merit.",
    level: "frontiersman",
    position: { top: 80, left: 72 }
  },
  {
    id: "f5",
    title: "First Aid Merit Earned",
    description: "Earn the First Aid merit.",
    level: "frontiersman",
    position: { top: 76, left: 55 } // Crossing the river
  },

  // Buckskin (Middle Left)
  {
    id: "b1",
    title: "1 Year FCF Membership",
    description: "Be an active FCF member for at least one year.",
    level: "buckskin",
    position: { top: 62, left: 35 }
  },
  {
    id: "b2",
    title: "Company Trapper Achieved",
    description: "Earn the Trappers Brigade Company Trapper status.",
    level: "buckskin",
    position: { top: 58, left: 22 }
  },
  {
    id: "b3",
    title: "Buckskin Workbook Complete",
    description: "Complete the Buckskin workbook requirements.",
    level: "buckskin",
    position: { top: 52, left: 30 }
  },
  {
    id: "b4",
    title: "Buckskin Advancement Camp",
    description: "Attend and complete the Buckskin Advancement Camp.",
    level: "buckskin",
    position: { top: 46, left: 25 }
  },

  // Wilderness (Top Right - Summit)
  {
    id: "w1",
    title: "2 Year FCF Membership",
    description: "Be an active FCF member for at least two years.",
    level: "wilderness",
    position: { top: 35, left: 60 }
  },
  {
    id: "w2",
    title: "Wilderness Vigil Completed",
    description: "Complete the Wilderness Vigil.",
    level: "wilderness",
    position: { top: 30, left: 78 }
  },
  {
    id: "w3",
    title: "Bourgeois Trapper Achieved",
    description: "Earn the Trappers Brigade Bourgeois Trapper status.",
    level: "wilderness",
    position: { top: 24, left: 65 }
  },
  {
    id: "w4",
    title: "Assisted Frontier Adventure",
    description: "Assist in conducting a Frontier Adventure event.",
    level: "wilderness",
    position: { top: 18, left: 78 }
  },
  {
    id: "w5",
    title: "Mentored New FCF Member",
    description: "Mentor a new member into FCF.",
    level: "wilderness",
    position: { top: 10, left: 85 } // Summit Torch
  }
];

export const InteractiveTrailMap = () => {
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [selectedStep, setSelectedStep] = useState<TrailStep | null>(null);
  const [showSummitMessage, setShowSummitMessage] = useState(false);

  // Load progress
  useEffect(() => {
    const saved = localStorage.getItem("fcfTrailProgress");
    if (saved) {
      setCompletedSteps(JSON.parse(saved));
    }
  }, []);

  // Check for summit completion
  useEffect(() => {
    const allIds = TRAIL_STEPS.map(s => s.id);
    const isAllComplete = allIds.every(id => completedSteps.includes(id));
    if (isAllComplete && !showSummitMessage) {
      setShowSummitMessage(true);
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.3 }
      });
    }
  }, [completedSteps]);

  const toggleStep = (id: string) => {
    let newSteps;
    if (completedSteps.includes(id)) {
      newSteps = completedSteps.filter(s => s !== id);
    } else {
      newSteps = [...completedSteps, id];
    }
    setCompletedSteps(newSteps);
    localStorage.setItem("fcfTrailProgress", JSON.stringify(newSteps));
  };

  const getLevelProgress = (level: "frontiersman" | "buckskin" | "wilderness") => {
    const levelSteps = TRAIL_STEPS.filter(s => s.level === level);
    const completedLevelSteps = levelSteps.filter(s => completedSteps.includes(s.id));
    return (completedLevelSteps.length / levelSteps.length) * 100;
  };

  const isLevelUnlocked = (level: "frontiersman" | "buckskin" | "wilderness") => {
    if (level === "frontiersman") return true;
    if (level === "buckskin") return getLevelProgress("frontiersman") === 100;
    if (level === "wilderness") return getLevelProgress("buckskin") === 100;
    return false;
  };

  return (
    <div className="relative w-full bg-black min-h-screen overflow-hidden flex flex-col items-center">
      {/* Progress HUD */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-col md:flex-row justify-between gap-4 pointer-events-none">
        <div className="bg-black/60 backdrop-blur-md p-4 rounded-lg border border-white/10 pointer-events-auto">
          <h2 className="text-white font-display font-bold mb-2">Trail Progress</h2>
          <div className="space-y-3 w-64">
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Frontiersman</span>
                <span>{Math.round(getLevelProgress("frontiersman"))}%</span>
              </div>
              <Progress value={getLevelProgress("frontiersman")} className="h-2 bg-blue-950" indicatorClassName="bg-blue-500" />
            </div>
            <div className={`transition-opacity ${isLevelUnlocked("buckskin") ? "opacity-100" : "opacity-50"}`}>
               <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Buckskin</span>
                <span>{Math.round(getLevelProgress("buckskin"))}%</span>
              </div>
              <Progress value={getLevelProgress("buckskin")} className="h-2 bg-amber-950" indicatorClassName="bg-amber-600" />
            </div>
            <div className={`transition-opacity ${isLevelUnlocked("wilderness") ? "opacity-100" : "opacity-50"}`}>
               <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Wilderness</span>
                <span>{Math.round(getLevelProgress("wilderness"))}%</span>
              </div>
              <Progress value={getLevelProgress("wilderness")} className="h-2 bg-emerald-950" indicatorClassName="bg-emerald-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative w-full max-w-5xl aspect-[4/5] md:aspect-[16/9] shadow-2xl rounded-xl overflow-hidden mt-20 md:mt-8 mx-4 border-4 border-[#3a2718]">
        {/* Background Image */}
        <img 
          src={mapImage} 
          alt="Trail Map" 
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Overlay Gradients for Mood */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
        
        {/* Connection Lines (SVG) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-50">
          <polyline 
            points={TRAIL_STEPS.map(s => `${s.position.left},${s.position.top}`).join(" ")}
            fill="none" 
            stroke="white" 
            strokeWidth="2" 
            strokeDasharray="5,5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Region Labels */}
        <div className="absolute pointer-events-none z-0" style={{ top: '85%', left: '25%' }}>
          <div className="bg-[#d4b483] text-[#3a2718] px-4 py-2 rounded-sm shadow-lg border-2 border-[#5c4033] transform -rotate-2 text-center opacity-90">
            <h3 className="font-display font-bold text-lg md:text-2xl uppercase tracking-widest leading-none">Frontiersman</h3>
            <p className="font-serif italic text-xs md:text-sm font-bold">Enter the Trail</p>
          </div>
        </div>

        <div className="absolute pointer-events-none z-0" style={{ top: '52%', left: '65%' }}>
          <div className="bg-[#d4b483] text-[#3a2718] px-4 py-2 rounded-sm shadow-lg border-2 border-[#5c4033] transform rotate-2 text-center opacity-90">
            <h3 className="font-display font-bold text-lg md:text-2xl uppercase tracking-widest leading-none">Buckskin</h3>
            <p className="font-serif italic text-xs md:text-sm font-bold">Prove the Skills</p>
          </div>
        </div>

        <div className="absolute pointer-events-none z-0" style={{ top: '25%', left: '30%' }}>
          <div className="bg-[#d4b483] text-[#3a2718] px-4 py-2 rounded-sm shadow-lg border-2 border-[#5c4033] transform -rotate-1 text-center opacity-90">
            <h3 className="font-display font-bold text-lg md:text-2xl uppercase tracking-widest leading-none">Wilderness</h3>
            <p className="font-serif italic text-xs md:text-sm font-bold">Lead the Way</p>
          </div>
        </div>

        {/* Summit Torch */}
        <div 
          className="absolute z-10 -translate-x-1/2 -translate-y-1/2 transition-all duration-1000"
          style={{ top: '6%', left: '85%' }}
        >
          {showSummitMessage && (
            <div className="relative">
              <div className="absolute inset-0 bg-primary blur-[50px] animate-pulse"></div>
              <Flame className="w-16 h-16 text-primary animate-bounce drop-shadow-[0_0_20px_rgba(234,88,12,1)]" />
            </div>
          )}
        </div>

        {/* Nodes */}
        {TRAIL_STEPS.map((step, index) => {
          const unlocked = isLevelUnlocked(step.level);
          const completed = completedSteps.includes(step.id);
          const current = unlocked && !completed && (index === 0 || completedSteps.includes(TRAIL_STEPS[index - 1].id));
          
          let statusColor = "bg-gray-800 border-gray-600 text-gray-400"; // Locked
          if (completed) statusColor = "bg-green-600 border-green-400 text-white shadow-[0_0_15px_rgba(34,197,94,0.6)]";
          else if (current) statusColor = "bg-amber-600 border-amber-400 text-white animate-pulse shadow-[0_0_15px_rgba(245,158,11,0.6)]";
          else if (unlocked) statusColor = "bg-gray-700 border-gray-500 text-gray-300"; // Unlocked but not current

          return (
            <button
              key={step.id}
              onClick={() => unlocked && setSelectedStep(step)}
              disabled={!unlocked}
              className={`
                absolute w-8 h-8 md:w-12 md:h-12 rounded-full border-2 md:border-4 flex items-center justify-center z-10
                transition-all duration-300 hover:scale-110 -translate-x-1/2 -translate-y-1/2
                ${statusColor}
                ${!unlocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
              style={{ top: `${step.position.top}%`, left: `${step.position.left}%` }}
            >
              {completed ? <Check className="w-4 h-4 md:w-6 md:h-6" /> : <MapPin className="w-4 h-4 md:w-5 md:h-5" />}
            </button>
          );
        })}
      </div>

      {/* Step Modal */}
      <AnimatePresence>
        {selectedStep && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedStep(null)}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#2a1e16] border-2 border-[#5c4033] p-6 rounded-lg max-w-sm w-full shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedStep(null)}
                className="absolute top-2 right-2 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-display font-bold text-amber-500 mb-2 uppercase tracking-wider">
                {selectedStep.title}
              </h3>
              
              <div className="flex items-center gap-2 mb-4">
                <span className={`px-2 py-0.5 text-xs font-bold rounded uppercase 
                  ${selectedStep.level === 'frontiersman' ? 'bg-blue-900/50 text-blue-300' : 
                    selectedStep.level === 'buckskin' ? 'bg-amber-900/50 text-amber-300' : 'bg-emerald-900/50 text-emerald-300'}
                `}>
                  {selectedStep.level} Step
                </span>
              </div>

              <p className="text-gray-300 font-serif mb-6 leading-relaxed">
                {selectedStep.description}
              </p>

              <Button 
                onClick={() => {
                  toggleStep(selectedStep.id);
                  setSelectedStep(null);
                }}
                className={`w-full font-bold uppercase tracking-widest py-6
                  ${completedSteps.includes(selectedStep.id) 
                    ? 'bg-red-900/50 hover:bg-red-900 text-red-200 border border-red-800' 
                    : 'bg-green-700 hover:bg-green-600 text-white border border-green-500 shadow-lg'}
                `}
              >
                {completedSteps.includes(selectedStep.id) ? "Mark as Incomplete" : "Mark Complete"}
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Summit Celebration */}
      <AnimatePresence>
        {showSummitMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-10 left-0 right-0 z-40 flex justify-center pointer-events-none"
          >
            <div className="bg-primary text-white px-8 py-4 rounded-full shadow-[0_0_30px_rgba(234,88,12,0.8)] border border-white/20 font-display font-bold text-xl uppercase tracking-widest animate-pulse">
              Trail Complete — Wilderness Frontiersman
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
