import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Lock, Circle, X, Upload, AlertTriangle, ClipboardList, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { advancementMaps, markerPositions, MapStep } from "@/config/advancementMaps";
import confetti from "canvas-confetti";

interface Props {
  mapKey: "frontiersman" | "buckskin" | "wilderness";
}

export function AdvancementMapPage({ mapKey }: Props) {
  const { user } = useAuth();
  const mapConfig = advancementMaps[mapKey];
  const positions = markerPositions[mapKey];

  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [selectedStep, setSelectedStep] = useState<MapStep | null>(null);
  const [showServiceGate, setShowServiceGate] = useState(false);
  const [serviceGateStep, setServiceGateStep] = useState<MapStep | null>(null);
  const [showComplete, setShowComplete] = useState(false);

  const { data: serviceSummary } = useQuery({
    queryKey: ["/api/service/summary"],
    queryFn: async () => {
      const res = await fetch("/api/service/summary", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!user
  });

  const storageKey = `fcf_${mapKey}_progress`;

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setCompletedSteps(JSON.parse(saved));
    }
  }, [storageKey]);

  useEffect(() => {
    const allComplete = mapConfig.steps.every(s => completedSteps.includes(s.id));
    if (allComplete && completedSteps.length === mapConfig.steps.length && !showComplete) {
      setShowComplete(true);
      confetti({ particleCount: 200, spread: 100, origin: { y: 0.4 } });
    }
  }, [completedSteps, mapConfig.steps, showComplete]);

  const isGateLocked = (): boolean => {
    if (!mapConfig.gate) return false;
    const requiredKey = `fcf_${mapConfig.gate.requiresAchievement}_progress`;
    const saved = localStorage.getItem(requiredKey);
    if (!saved) return true;
    const progress = JSON.parse(saved);
    const requiredMap = advancementMaps[mapConfig.gate.requiresAchievement];
    return !requiredMap.steps.every(s => progress.includes(s.id));
  };

  const meetsServiceRequirement = (step: MapStep): boolean => {
    if (step.type !== "serviceGate") return true;
    if (!serviceSummary) return false;
    const approvedPoints = serviceSummary.totals?.approvedPoints || 0;
    return approvedPoints >= (step.requiredPointsMin || 0);
  };

  const getStepStatus = (step: MapStep, index: number): "completed" | "current" | "locked" => {
    if (completedSteps.includes(step.id)) return "completed";
    const prevSteps = mapConfig.steps.slice(0, index);
    const allPrevComplete = prevSteps.every(s => completedSteps.includes(s.id));
    if (!allPrevComplete) return "locked";
    return "current";
  };

  const handleMarkerClick = (step: MapStep, index: number) => {
    const status = getStepStatus(step, index);
    if (status === "locked") return;

    if (step.type === "serviceGate" && !meetsServiceRequirement(step)) {
      setServiceGateStep(step);
      setShowServiceGate(true);
      return;
    }

    setSelectedStep(step);
  };

  const toggleStep = (id: string) => {
    let newSteps;
    if (completedSteps.includes(id)) {
      newSteps = completedSteps.filter(s => s !== id);
    } else {
      newSteps = [...completedSteps, id];
    }
    setCompletedSteps(newSteps);
    localStorage.setItem(storageKey, JSON.stringify(newSteps));
    setSelectedStep(null);
  };

  if (isGateLocked()) {
    const prevMap = mapConfig.gate?.requiresAchievement || "frontiersman";
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8">
        <Lock className="w-24 h-24 text-gray-600 mb-6" />
        <h1 className="text-3xl font-display font-bold text-white mb-4">{mapConfig.title} Locked</h1>
        <p className="text-gray-400 text-center mb-8 max-w-md">
          Complete all steps on the {advancementMaps[prevMap].title} trail to unlock this advancement.
        </p>
        <Link href={`/trail/${prevMap}`}>
          <Button className="bg-amber-700 hover:bg-amber-600 text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go to {advancementMaps[prevMap].title} Trail
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-md mb-4">
        <Link href="/trail">
          <Button variant="ghost" className="text-gray-400 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Trail Selection
          </Button>
        </Link>
      </div>

      <h1 className="text-3xl font-display font-bold text-amber-400 mb-2">{mapConfig.title}</h1>
      <p className="text-gray-400 text-sm mb-6">{mapConfig.theme}</p>

      <div className="relative w-full max-w-md rounded-xl overflow-hidden border-4 border-[#3a2718] shadow-2xl">
        <img src={mapConfig.bg} alt={`${mapConfig.title} Trail Map`} className="w-full h-auto block" />

        {mapConfig.steps.map((step, index) => {
          const status = getStepStatus(step, index);
          const pos = positions[index];

          let markerStyle = "bg-gray-700 border-gray-500 text-gray-400";
          if (status === "completed") {
            markerStyle = "bg-green-600 border-green-400 text-white shadow-[0_0_15px_rgba(34,197,94,0.6)]";
          } else if (status === "current") {
            markerStyle = "bg-amber-600 border-amber-400 text-white animate-pulse shadow-[0_0_15px_rgba(245,158,11,0.6)]";
          }

          return (
            <button
              key={step.id}
              onClick={() => handleMarkerClick(step, index)}
              disabled={status === "locked"}
              className={`absolute w-10 h-10 rounded-full border-3 flex items-center justify-center z-20 transition-all duration-300 hover:scale-110 -translate-x-1/2 -translate-y-1/2 ${markerStyle} ${status === "locked" ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              style={{ top: pos.top, left: pos.left }}
              data-testid={`marker-${step.id}`}
            >
              {status === "completed" ? (
                <Check className="w-5 h-5" />
              ) : status === "locked" ? (
                <Lock className="w-4 h-4" />
              ) : (
                <Circle className="w-5 h-5" />
              )}
            </button>
          );
        })}
      </div>

      <div className="w-full max-w-md mt-6 space-y-2">
        {mapConfig.steps.map((step, index) => {
          const status = getStepStatus(step, index);
          return (
            <div
              key={step.id}
              className={`flex items-center gap-3 p-3 rounded border ${
                status === "completed" ? "bg-green-900/20 border-green-800/50 text-green-300" :
                status === "current" ? "bg-amber-900/20 border-amber-800/50 text-amber-300" :
                "bg-gray-900/20 border-gray-800/50 text-gray-500"
              }`}
            >
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                status === "completed" ? "bg-green-600" : status === "current" ? "bg-amber-600" : "bg-gray-700"
              }`}>
                {status === "completed" ? <Check className="w-4 h-4 text-white" /> : 
                 status === "locked" ? <Lock className="w-3 h-3 text-gray-400" /> :
                 <span className="text-xs font-bold text-white">{index + 1}</span>}
              </div>
              <span className="text-sm">{step.label}</span>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {selectedStep && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedStep(null)}>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#2a1e16] border-2 border-[#5c4033] p-6 rounded-lg max-w-sm w-full shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              <button onClick={() => setSelectedStep(null)} className="absolute top-2 right-2 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-lg font-display font-bold text-amber-400 mb-4">{selectedStep.label}</h3>

              {selectedStep.type === "proofUpload" && (
                <div className="mb-4 p-4 border border-dashed border-amber-700/50 rounded bg-black/20 text-center">
                  <Upload className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">Proof upload coming soon</p>
                </div>
              )}

              <Button
                onClick={() => toggleStep(selectedStep.id)}
                className={`w-full font-bold uppercase tracking-widest py-5 ${
                  completedSteps.includes(selectedStep.id)
                    ? "bg-red-900/50 hover:bg-red-900 text-red-200 border border-red-800"
                    : "bg-green-700 hover:bg-green-600 text-white border border-green-500"
                }`}
              >
                {completedSteps.includes(selectedStep.id) ? "Mark Incomplete" : "Mark Complete"}
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
              <button onClick={() => setShowServiceGate(false)} className="absolute top-2 right-2 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-900/30 rounded-full">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="text-xl font-display font-bold text-red-400">Service Required</h3>
              </div>

              <p className="text-gray-300 mb-4">
                Service hours are required and tracked through the Trappers Brigade. You need{" "}
                <span className="text-white font-bold">{serviceGateStep.requiredTrappers}</span> status ({serviceGateStep.requiredPointsMin}+ points).
              </p>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setShowServiceGate(false)} className="flex-1 border-gray-600 text-gray-300">
                  Back
                </Button>
                <Link href="/service-tracker" className="flex-1">
                  <Button className="w-full bg-amber-700 hover:bg-amber-600 text-white">
                    <ClipboardList className="w-4 h-4 mr-2" />
                    Service Tracker
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showComplete && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-10 left-0 right-0 z-40 flex justify-center"
          >
            <div className="bg-green-600 text-white px-8 py-4 rounded-full shadow-lg font-display font-bold text-lg uppercase tracking-widest">
              {mapConfig.title} Complete!
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
