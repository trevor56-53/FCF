import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Lock, Info, X, MapPin, Flame, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import mapImage from "@assets/generated_images/detailed_vertical_fantasy_map_with_river_waterfalls_and_three_distinct_regions.png";
import confetti from "canvas-confetti";

import { DEFAULT_TRAIL_STEPS, TrailStep } from "@/data/trailData";

export const InteractiveTrailMap = () => {
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [selectedStep, setSelectedStep] = useState<TrailStep | null>(null);
  const [showSummitMessage, setShowSummitMessage] = useState(false);

  const { data: trailData } = useQuery({
    queryKey: ["/api/trail"],
    queryFn: async () => {
      const res = await fetch("/api/trail");
      if (!res.ok) return [];
      return res.json();
    }
  });

  const steps: TrailStep[] = trailData && trailData.length > 0
    ? trailData.map((s: any) => ({
        ...s,
        position: typeof s.position === 'string' ? JSON.parse(s.position) : s.position
      }))
    : DEFAULT_TRAIL_STEPS;

  const workbooks = [
    {
      title: "Frontiersmen Workbook (2023)",
      url: "http://www.nationalfcf.com/files/workbooks/Frontiersmen%20Workbook%202023.pdf",
      level: "frontiersman"
    },
    {
      title: "Buckskin Workbook (2017)",
      url: "http://www.nationalfcf.com/files/workbooks/Buckskin%20Workbook%202017.pdf",
      level: "buckskin"
    },
    {
      title: "Wilderness Workbook (2017)",
      url: "http://www.nationalfcf.com/files/workbooks/Wilderness%20Workbook%202017.pdf",
      level: "wilderness"
    }
  ];

  // Load progress
  useEffect(() => {
    const saved = localStorage.getItem("fcfTrailProgress");
    if (saved) {
      setCompletedSteps(JSON.parse(saved));
    }
  }, []);

  // Check for summit completion
  useEffect(() => {
    const allIds = steps.map(s => s.id);
    const isAllComplete = allIds.every(id => completedSteps.includes(id));
    if (isAllComplete && !showSummitMessage) {
      setShowSummitMessage(true);
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.3 }
      });
    }
  }, [completedSteps, steps]);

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
    const levelSteps = steps.filter(s => s.level === level);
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
      {/* Map Container */}
      <div className="relative w-full max-w-6xl aspect-[16/9] shadow-2xl rounded-xl overflow-hidden mt-20 md:mt-8 mx-4 border-4 border-[#3a2718]">
        {/* Background Image */}
        <img 
          src={mapImage} 
          alt="Trail Map" 
          className="absolute inset-0 w-full h-full object-cover scale-110"
        />

        {/* Overlay Gradients for Mood */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
        
        {/* Connection Lines (SVG) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-50">
          <polyline 
            points={steps.map(s => `${s.position.left},${s.position.top}`).join(" ")}
            fill="none" 
            stroke="white" 
            strokeWidth="2" 
            strokeDasharray="5,5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Region Labels */}
        <div className="absolute z-20" style={{ top: '82%', left: '30%' }}>
          <a 
            href={workbooks[0].url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="block bg-[#d4b483] text-[#3a2718] px-4 py-2 rounded-sm shadow-lg border-2 border-[#5c4033] text-center opacity-90 hover:bg-white hover:scale-105 transition-all cursor-pointer"
          >
            <h3 className="font-display font-bold text-lg md:text-2xl uppercase tracking-widest leading-none">Frontiersmen</h3>
            <p className="font-serif italic text-xs md:text-sm font-bold">Enter the Trail</p>
            <div className="mt-1 flex items-center justify-center gap-1 text-[10px] font-bold uppercase border-t border-[#3a2718]/20 pt-1">
              <BookOpen className="w-3 h-3" /> Workbook
            </div>
          </a>
        </div>

        <div className="absolute z-20" style={{ top: '52%', left: '65%' }}>
          <a 
            href={workbooks[1].url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="block bg-[#d4b483] text-[#3a2718] px-4 py-2 rounded-sm shadow-lg border-2 border-[#5c4033] transform rotate-2 text-center opacity-90 hover:bg-white hover:scale-105 transition-all cursor-pointer"
          >
            <h3 className="font-display font-bold text-lg md:text-2xl uppercase tracking-widest leading-none">Buckskin</h3>
            <p className="font-serif italic text-xs md:text-sm font-bold">Prove the Skills</p>
            <div className="mt-1 flex items-center justify-center gap-1 text-[10px] font-bold uppercase border-t border-[#3a2718]/20 pt-1">
              <BookOpen className="w-3 h-3" /> Workbook
            </div>
          </a>
        </div>

        <div className="absolute z-20" style={{ top: '25%', left: '20%' }}>
          <a 
            href={workbooks[2].url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="block bg-[#d4b483] text-[#3a2718] px-4 py-2 rounded-sm shadow-lg border-2 border-[#5c4033] transform -rotate-1 text-center opacity-90 hover:bg-white hover:scale-105 transition-all cursor-pointer"
          >
            <h3 className="font-display font-bold text-lg md:text-2xl uppercase tracking-widest leading-none">Wilderness</h3>
            <p className="font-serif italic text-xs md:text-sm font-bold">Lead the Way</p>
            <div className="mt-1 flex items-center justify-center gap-1 text-[10px] font-bold uppercase border-t border-[#3a2718]/20 pt-1">
              <BookOpen className="w-3 h-3" /> Workbook
            </div>
          </a>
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
        {steps.map((step, index) => {
          const unlocked = isLevelUnlocked(step.level);
          const completed = completedSteps.includes(step.id);
          const current = unlocked && !completed && (index === 0 || completedSteps.includes(steps[index - 1].id));
          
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
