import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Lock, Info, X, MapPin, Flame, BookOpen, AlertTriangle, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import mapImage from "@assets/trail-of-grizzly-map.png";
import confetti from "canvas-confetti";
import { useAuth } from "@/hooks/use-auth";

interface TrailLevel {
  id: string;
  title: string;
  level: "frontiersman" | "buckskin" | "wilderness";
  requiresService: boolean;
  requiredTrappers?: string;
  requiredPointsMin?: number;
  descriptionShort: string;
  description: string;
  position: { top: number; left: number };
}

const TRAIL_LEVELS: TrailLevel[] = [
  {
    id: "frontiersman",
    title: "Frontiersman",
    level: "frontiersman",
    requiresService: false,
    descriptionShort: "Start the journey — pledge, fire skill, 5 logs meaning, Frontier Adventure.",
    description: "Begin your FCF journey with the Frontiersman level. Complete your pledge, learn fire-starting skills, understand the meaning of the 5 logs, and attend a Frontier Adventure.",
    position: { top: 85, left: 35 }
  },
  {
    id: "buckskin",
    title: "Buckskin",
    level: "buckskin",
    requiresService: true,
    requiredTrappers: "Company Trapper",
    requiredPointsMin: 20,
    descriptionShort: "Service + one merit + trace + primitive outfit + possibles bag & horn.",
    description: "Prove your skills and service. Complete one merit, learn to trace, create a primitive outfit, and craft a possibles bag with powder horn. Requires Company Trapper status.",
    position: { top: 55, left: 55 }
  },
  {
    id: "wilderness",
    title: "Wilderness",
    level: "wilderness",
    requiresService: true,
    requiredTrappers: "Bourgeois Trapper",
    requiredPointsMin: 60,
    descriptionShort: "Higher service + vigil + advanced skills + mentor + chapter leadership.",
    description: "Lead the way as a Wilderness Frontiersman. Complete your vigil, demonstrate advanced skills, mentor others, and take on chapter leadership. Requires Bourgeois Trapper status.",
    position: { top: 25, left: 40 }
  }
];

const RIVER_CALLOUTS = [
  { text: "Frontiersman: Start the journey — pledge, fire, 5 logs, Frontier Adventure.", position: { top: 92, left: 20 } },
  { text: "Trappers Brigade: Your service record — points/hours tracked here.", position: { top: 78, left: 60 } },
  { text: "Company Trapper: Service milestone required for Buckskin.", position: { top: 68, left: 25 } },
  { text: "Buckskin: Prove service + skill — merit, trace, outfit, possibles.", position: { top: 48, left: 70 } },
  { text: "Bourgeois Trapper: Service milestone required for Wilderness.", position: { top: 38, left: 20 } },
  { text: "Wilderness: Lead & mentor — vigil, advanced skills, leadership.", position: { top: 15, left: 55 } }
];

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

export const InteractiveTrailMap = () => {
  const { user } = useAuth();
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [selectedStep, setSelectedStep] = useState<TrailLevel | null>(null);
  const [showServiceGate, setShowServiceGate] = useState(false);
  const [serviceGateStep, setServiceGateStep] = useState<TrailLevel | null>(null);
  const [showSummitMessage, setShowSummitMessage] = useState(false);

  const { data: serviceSummary } = useQuery({
    queryKey: ["/api/service/summary"],
    queryFn: async () => {
      const res = await fetch("/api/service/summary", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!user
  });

  useEffect(() => {
    const saved = localStorage.getItem("fcfTrailProgress");
    if (saved) {
      setCompletedSteps(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const allIds = TRAIL_LEVELS.map(s => s.id);
    const isAllComplete = allIds.every(id => completedSteps.includes(id));
    if (isAllComplete && !showSummitMessage && completedSteps.length === allIds.length) {
      setShowSummitMessage(true);
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.3 }
      });
    }
  }, [completedSteps]);

  const meetsServiceRequirement = (step: TrailLevel): boolean => {
    if (!step.requiresService) return true;
    if (!serviceSummary) return false;
    
    const approvedPoints = serviceSummary.totals?.approvedPoints || 0;
    const requiredPoints = step.requiredPointsMin || 0;
    
    return approvedPoints >= requiredPoints;
  };

  const handleStepClick = (step: TrailLevel) => {
    if (step.requiresService && !meetsServiceRequirement(step)) {
      setServiceGateStep(step);
      setShowServiceGate(true);
    } else {
      setSelectedStep(step);
    }
  };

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

  const isLevelUnlocked = (level: "frontiersman" | "buckskin" | "wilderness") => {
    if (level === "frontiersman") return true;
    if (level === "buckskin") return completedSteps.includes("frontiersman");
    if (level === "wilderness") return completedSteps.includes("buckskin");
    return false;
  };

  return (
    <div className="relative w-full bg-black min-h-screen overflow-hidden flex flex-col items-center">
      {/* Map Container */}
      <div className="relative w-full max-w-2xl aspect-[9/16] shadow-2xl rounded-xl overflow-hidden mt-8 mx-4 border-4 border-[#3a2718]">
        {/* Background Image - New Frontier Advancements Map */}
        <img 
          src={mapImage} 
          alt="Frontier Advancements Trail Map" 
          className="absolute inset-0 w-full h-full object-contain bg-[#1a1410]"
        />

        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

        {/* River Callouts */}
        {RIVER_CALLOUTS.map((callout, index) => (
          <div
            key={index}
            className="absolute z-20 max-w-[180px] md:max-w-[220px] pointer-events-none"
            style={{ top: `${callout.position.top}%`, left: `${callout.position.left}%`, transform: 'translate(-50%, -50%)' }}
          >
            <div className="bg-[#f5e6c8]/90 text-[#3a2718] px-2 py-1 md:px-3 md:py-2 rounded shadow-lg border border-[#8b7355] text-[9px] md:text-xs font-serif leading-tight">
              {callout.text}
            </div>
          </div>
        ))}

        {/* Road Trail Markers */}
        {TRAIL_LEVELS.map((step) => {
          const unlocked = isLevelUnlocked(step.level);
          const completed = completedSteps.includes(step.id);
          const meetsService = meetsServiceRequirement(step);
          const current = unlocked && !completed;
          
          let statusColor = "bg-gray-800 border-gray-600 text-gray-400";
          if (completed) statusColor = "bg-green-600 border-green-400 text-white shadow-[0_0_15px_rgba(34,197,94,0.6)]";
          else if (current && meetsService) statusColor = "bg-amber-600 border-amber-400 text-white animate-pulse shadow-[0_0_15px_rgba(245,158,11,0.6)]";
          else if (current && !meetsService) statusColor = "bg-red-700 border-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]";
          else if (unlocked) statusColor = "bg-gray-700 border-gray-500 text-gray-300";

          return (
            <button
              key={step.id}
              onClick={() => unlocked && handleStepClick(step)}
              disabled={!unlocked}
              className={`
                absolute w-12 h-12 md:w-16 md:h-16 rounded-full border-3 md:border-4 flex items-center justify-center z-30
                transition-all duration-300 hover:scale-110 -translate-x-1/2 -translate-y-1/2
                ${statusColor}
                ${!unlocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
              style={{ top: `${step.position.top}%`, left: `${step.position.left}%` }}
              data-testid={`trail-marker-${step.id}`}
            >
              {completed ? (
                <Check className="w-6 h-6 md:w-8 md:h-8" />
              ) : step.requiresService && !meetsService ? (
                <Lock className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <MapPin className="w-5 h-5 md:w-6 md:h-6" />
              )}
            </button>
          );
        })}

        {/* Level Labels on Road */}
        {TRAIL_LEVELS.map((step) => (
          <div
            key={`label-${step.id}`}
            className="absolute z-25 pointer-events-none"
            style={{ top: `${step.position.top + 8}%`, left: `${step.position.left}%`, transform: 'translateX(-50%)' }}
          >
            <div className="bg-[#2a1e16]/90 text-amber-400 px-3 py-1 rounded-sm border border-amber-800/50 font-display font-bold text-xs md:text-sm uppercase tracking-wider shadow-lg whitespace-nowrap">
              {step.title}
            </div>
          </div>
        ))}

        {/* Summit Flame */}
        <div 
          className="absolute z-10 -translate-x-1/2 -translate-y-1/2 transition-all duration-1000"
          style={{ top: '8%', left: '50%' }}
        >
          {showSummitMessage && (
            <div className="relative">
              <div className="absolute inset-0 bg-primary blur-[50px] animate-pulse"></div>
              <Flame className="w-16 h-16 text-primary animate-bounce drop-shadow-[0_0_20px_rgba(234,88,12,1)]" />
            </div>
          )}
        </div>
      </div>

      {/* Workbook Links */}
      <div className="w-full max-w-3xl mt-8 px-4 grid md:grid-cols-3 gap-4">
        {workbooks.map((wb) => (
          <a
            key={wb.level}
            href={wb.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#d4b483] text-[#3a2718] px-4 py-3 rounded shadow-lg border-2 border-[#5c4033] text-center hover:bg-white hover:scale-105 transition-all cursor-pointer"
          >
            <h3 className="font-display font-bold text-sm md:text-base uppercase tracking-wide">{wb.level}</h3>
            <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase mt-1">
              <BookOpen className="w-3 h-3" /> Workbook
            </div>
          </a>
        ))}
      </div>

      {/* Step Details Modal */}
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
                  {selectedStep.level} Level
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
                data-testid="button-toggle-step"
              >
                {completedSteps.includes(selectedStep.id) ? "Mark as Incomplete" : "Mark Complete"}
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Service Gate Modal */}
      <AnimatePresence>
        {showServiceGate && serviceGateStep && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setShowServiceGate(false)}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#2a1e16] border-2 border-red-900/50 p-6 rounded-lg max-w-md w-full shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setShowServiceGate(false)}
                className="absolute top-2 right-2 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-900/30 rounded-full">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="text-xl font-display font-bold text-red-400 uppercase tracking-wider">
                  Service Required
                </h3>
              </div>

              <p className="text-gray-300 font-serif mb-4 leading-relaxed">
                Service hours are a required part of FCF advancement. Your service is tracked through the Trappers Brigade.
              </p>
              
              <p className="text-amber-400 font-semibold mb-4">
                The <span className="text-white">{serviceGateStep.title}</span> level requires <span className="text-white">{serviceGateStep.requiredTrappers}</span> status ({serviceGateStep.requiredPointsMin}+ points).
              </p>

              <div className="bg-black/30 rounded p-4 mb-6 border border-white/10">
                <h4 className="text-sm font-bold text-amber-500 uppercase tracking-wider mb-3">Steps to Unlock:</h4>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-start gap-2">
                    <ClipboardList className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <span>Log your service hours in the Service Tracker</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <span>Submit for verification by your leader</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <span>Reach {serviceGateStep.requiredTrappers} status</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Flame className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <span>Return to the Trail and continue</span>
                  </li>
                </ul>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowServiceGate(false)}
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  Back to Trail
                </Button>
                <Link href="/service-tracker" className="flex-1">
                  <Button className="w-full bg-amber-700 hover:bg-amber-600 text-white font-bold" data-testid="button-go-service-tracker">
                    <ClipboardList className="w-4 h-4 mr-2" />
                    Go to Service Tracker
                  </Button>
                </Link>
              </div>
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
