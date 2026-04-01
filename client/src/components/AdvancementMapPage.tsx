import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Lock, Circle, X, Upload, ChevronDown, ChevronUp, ArrowLeft, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { advancementMaps, markerPositions, MapStep, SubItem } from "@/config/advancementMaps";
import { TrailLegend } from "@/components/TrailLegend";

interface Props {
  mapKey: "frontiersman" | "buckskin" | "wilderness";
}

export function AdvancementMapPage({ mapKey }: Props) {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const mapConfig = advancementMaps[mapKey];
  const positions = markerPositions[mapKey];

  const [selectedStep, setSelectedStep] = useState<MapStep | null>(null);
  const [expandedSteps, setExpandedSteps] = useState<string[]>([]);
  const [paulDropdowns, setPaulDropdowns] = useState<Set<string>>(new Set());

  const togglePaulDropdown = (key: string) => {
    setPaulDropdowns(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const hasServiceGates = mapConfig.steps.some(s => s.subItems.some(sub => sub.type === "serviceGate"));

  const { data: serviceSummary } = useQuery({
    queryKey: ["/api/service/summary"],
    queryFn: async () => {
      const res = await fetch("/api/service/summary", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!user
  });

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

  const completedSubItems = allProgress?.[mapKey] || [];

  // Save progress mutation
  const saveProgressMutation = useMutation({
    mutationFn: async (newItems: string[]) => {
      const res = await fetch(`/api/trail-progress/${mapKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ completedSubItems: newItems })
      });
      if (!res.ok) throw new Error("Failed to save progress");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trail-progress"] });
    }
  });

  const isGateLocked = (): boolean => {
    if (!mapConfig.gate) return false;
    const requiredMapKey = mapConfig.gate.requiresAchievement;
    const requiredProgress = allProgress?.[requiredMapKey] || [];
    const requiredMap = advancementMaps[requiredMapKey];
    const allSubItems = requiredMap.steps.flatMap(s => s.subItems.map(sub => sub.id));
    return !allSubItems.every(id => requiredProgress.includes(id));
  };

  const meetsServiceRequirement = (subItem: SubItem): boolean => {
    if (subItem.type !== "serviceGate") return true;
    if (!serviceSummary) return false;
    const approvedHours = serviceSummary.totals?.approvedHours || 0;
    return approvedHours >= ((subItem as any).requiredHoursMin || subItem.requiredPointsMin || 0);
  };

  const isStepComplete = (step: MapStep): boolean => {
    return step.subItems.every(sub => completedSubItems.includes(sub.id));
  };

  const getStepProgress = (step: MapStep): { completed: number; total: number } => {
    const completed = step.subItems.filter(sub => completedSubItems.includes(sub.id)).length;
    return { completed, total: step.subItems.length };
  };

  const getStepStatus = (step: MapStep, index: number): "completed" | "current" | "locked" => {
    if (isStepComplete(step)) return "completed";
    const prevSteps = mapConfig.steps.slice(0, index);
    const allPrevComplete = prevSteps.every(s => isStepComplete(s));
    if (!allPrevComplete) return "locked";
    return "current";
  };

  const handleMarkerClick = (step: MapStep, index: number) => {
    const status = getStepStatus(step, index);
    
    if (status === "locked") {
      navigate(`/missing?map=${mapKey}&step=${step.id}`);
      return;
    }

    setSelectedStep(step);
  };

  const toggleSubItem = (id: string) => {
    let newItems;
    if (completedSubItems.includes(id)) {
      newItems = completedSubItems.filter(s => s !== id);
    } else {
      newItems = [...completedSubItems, id];
    }
    
    // Save to database
    saveProgressMutation.mutate(newItems);
    
    const allSubItems = mapConfig.steps.flatMap(s => s.subItems.map(sub => sub.id));
    const allComplete = allSubItems.every(id => newItems.includes(id));
    if (allComplete) {
      setSelectedStep(null);
      setTimeout(() => {
        navigate(`/complete/${mapKey}`);
      }, 300);
    }
  };

  const toggleExpandStep = (stepId: string) => {
    if (expandedSteps.includes(stepId)) {
      setExpandedSteps(expandedSteps.filter(id => id !== stepId));
    } else {
      setExpandedSteps([...expandedSteps, stepId]);
    }
  };

  if (isGateLocked()) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8">
        <Lock className="w-24 h-24 text-gray-600 mb-6" />
        <h1 className="text-3xl font-display font-bold text-white mb-4">{mapConfig.title} Locked</h1>
        <p className="text-gray-400 text-center mb-8 max-w-md">
          Complete all steps on the {advancementMaps[mapConfig.gate!.requiresAchievement].title} trail to unlock this advancement.
        </p>
        <div className="flex gap-4">
          <Link href={`/trail/${mapConfig.gate!.requiresAchievement}`}>
            <Button className="bg-amber-700 hover:bg-amber-600 text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go to {advancementMaps[mapConfig.gate!.requiresAchievement].title} Trail
            </Button>
          </Link>
          <Link href={`/missing?map=${mapKey}`}>
            <Button variant="outline" className="border-gray-600 text-gray-300">
              See What's Missing
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center py-8 px-4 pb-24 md:pb-8">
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

        <TrailLegend showServiceGate={hasServiceGates} />

        {mapConfig.steps.map((step, index) => {
          const status = getStepStatus(step, index);
          const pos = positions[index];
          const progress = getStepProgress(step);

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
              className={`absolute w-12 h-12 rounded-full border-3 flex flex-col items-center justify-center z-20 transition-all duration-300 hover:scale-110 -translate-x-1/2 -translate-y-1/2 ${markerStyle} ${status === "locked" ? "opacity-50 cursor-pointer" : "cursor-pointer"}`}
              style={{ top: pos.top, left: pos.left }}
              data-testid={`marker-${step.id}`}
            >
              {status === "completed" ? (
                <Check className="w-5 h-5" />
              ) : status === "locked" ? (
                <Lock className="w-4 h-4" />
              ) : (
                <span className="text-xs font-bold">{progress.completed}/{progress.total}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="w-full max-w-md mt-6 space-y-2">
        {mapConfig.steps.map((step, index) => {
          const status = getStepStatus(step, index);
          const progress = getStepProgress(step);
          const isExpanded = expandedSteps.includes(step.id);
          
          return (
            <div key={step.id} className="rounded border overflow-hidden transition-colors"
              style={{
                backgroundColor: status === "completed" ? "rgba(34, 197, 94, 0.1)" :
                  status === "current" ? "rgba(245, 158, 11, 0.1)" : "rgba(31, 41, 55, 0.3)",
                borderColor: status === "completed" ? "rgba(34, 197, 94, 0.3)" :
                  status === "current" ? "rgba(245, 158, 11, 0.3)" : "rgba(55, 65, 81, 0.5)"
              }}
            >
              <button
                onClick={() => status !== "locked" ? toggleExpandStep(step.id) : handleMarkerClick(step, index)}
                className="w-full flex items-center gap-3 p-4"
                data-testid={`step-list-${step.id}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  status === "completed" ? "bg-green-600" : status === "current" ? "bg-amber-600" : "bg-gray-700"
                }`}>
                  {status === "completed" ? <Check className="w-5 h-5 text-white" /> : 
                   status === "locked" ? <Lock className="w-4 h-4 text-gray-400" /> :
                   <span className="text-sm font-bold text-white">{index + 1}</span>}
                </div>
                <div className="flex-1 text-left">
                  <div className={`text-base font-bold ${
                    status === "completed" ? "text-green-300" :
                    status === "current" ? "text-amber-300" : "text-gray-500"
                  }`}>
                    {step.label}
                  </div>
                  <div className="text-xs text-gray-500">{step.description}</div>
                  {status !== "locked" && (
                    <div className="text-xs mt-1">
                      <span className={status === "completed" ? "text-green-400" : "text-amber-400"}>
                        {progress.completed}/{progress.total} complete
                      </span>
                    </div>
                  )}
                </div>
                {status !== "locked" && (
                  isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </button>

              <AnimatePresence>
                {isExpanded && status !== "locked" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-2">
                      {step.subItems.map((subItem) => {
                        const isComplete = completedSubItems.includes(subItem.id);
                        const meetsService = meetsServiceRequirement(subItem);
                        
                        return (
                          <div
                            key={subItem.id}
                            className={`flex items-center gap-3 p-3 rounded border transition-colors ${
                              isComplete ? "bg-green-900/30 border-green-800/50" :
                              subItem.type === "serviceGate" && !meetsService ? "bg-red-900/20 border-red-800/50" :
                              "bg-black/20 border-gray-700/50"
                            }`}
                          >
                            <button
                              onClick={() => user && (subItem.type !== "serviceGate" || meetsService) ? toggleSubItem(subItem.id) : null}
                              disabled={!user || (subItem.type === "serviceGate" && !meetsService)}
                              className={`w-6 h-6 rounded flex items-center justify-center flex-shrink-0 transition-colors ${
                                isComplete ? "bg-green-600" :
                                !user ? "bg-gray-700" :
                                subItem.type === "serviceGate" && !meetsService ? "bg-red-700" :
                                "bg-gray-700 hover:bg-amber-600"
                              }`}
                              data-testid={`subitem-${subItem.id}`}
                            >
                              {isComplete ? <Check className="w-4 h-4 text-white" /> :
                               !user ? <Lock className="w-3 h-3 text-gray-400" /> :
                               <Circle className="w-3 h-3 text-gray-400" />}
                            </button>
                            <div className="flex-1">
                              <span className={`text-sm ${isComplete ? "text-green-300 line-through" : "text-gray-300"}`}>
                                {subItem.label}
                              </span>
                              {subItem.type === "proofUpload" && !isComplete && (
                                <div className="flex items-center gap-1 mt-1">
                                  <Upload className="w-3 h-3 text-amber-500" />
                                  <span className="text-[10px] text-amber-500">Proof upload coming soon</span>
                                </div>
                              )}
                              {subItem.type === "serviceGate" && !meetsService && (
                                <Link href="/service-tracker" className="flex items-center gap-1 mt-1 text-red-400 hover:text-red-300">
                                  <span className="text-[10px]">Requires {subItem.requiredPointsMin} service points - </span>
                                  <span className="text-[10px] underline">Log service hours</span>
                                </Link>
                              )}
                              {subItem.type === "mentorLink" && !isComplete && (
                                <div className="mt-1 space-y-1">
                                  <button
                                    onClick={() => togglePaulDropdown(`inline-${subItem.id}`)}
                                    className="flex items-center gap-1 text-amber-400 hover:text-amber-300 transition-colors"
                                    data-testid={`paul-toggle-inline-${subItem.id}`}
                                  >
                                    <Heart className="w-3 h-3" />
                                    <span className="text-[10px]">Find a "Paul"</span>
                                    {paulDropdowns.has(`inline-${subItem.id}`)
                                      ? <ChevronUp className="w-3 h-3" />
                                      : <ChevronDown className="w-3 h-3" />}
                                  </button>
                                  {paulDropdowns.has(`inline-${subItem.id}`) && (
                                    <div className="text-[10px] text-stone-400 bg-amber-900/20 border border-amber-700/30 rounded p-2 leading-relaxed" data-testid="paul-dropdown-text">
                                      Find a "Paul". What an interesting life the apostle Paul lived. He experienced so many life-changing experiences and moments.
                                    </div>
                                  )}
                                  <Link href="/mentorship" className="flex items-center gap-1 text-amber-500 hover:text-amber-400">
                                    <span className="text-[10px] underline">Request a mentor</span>
                                  </Link>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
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
              className="bg-[#2a1e16] border-2 border-[#5c4033] p-6 rounded-lg max-w-md w-full shadow-2xl relative max-h-[80vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <button onClick={() => setSelectedStep(null)} className="absolute top-2 right-2 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-amber-600 flex items-center justify-center">
                  <span className="text-xl font-bold text-white">{mapConfig.steps.indexOf(selectedStep) + 1}</span>
                </div>
                <div>
                  <h3 className="text-xl font-display font-bold text-amber-400">{selectedStep.label}</h3>
                  <p className="text-sm text-gray-400">{selectedStep.description}</p>
                </div>
              </div>

              <div className="space-y-3">
                {selectedStep.subItems.map((subItem) => {
                  const isComplete = completedSubItems.includes(subItem.id);
                  const meetsService = meetsServiceRequirement(subItem);
                  
                  return (
                    <div
                      key={subItem.id}
                      className={`flex items-center gap-3 p-3 rounded border ${
                        isComplete ? "bg-green-900/30 border-green-800/50" :
                        subItem.type === "serviceGate" && !meetsService ? "bg-red-900/20 border-red-800/50" :
                        "bg-black/30 border-gray-700/50"
                      }`}
                    >
                      <button
                        onClick={() => user && (subItem.type !== "serviceGate" || meetsService) ? toggleSubItem(subItem.id) : null}
                        disabled={!user || (subItem.type === "serviceGate" && !meetsService)}
                        className={`w-7 h-7 rounded flex items-center justify-center flex-shrink-0 transition-colors ${
                          isComplete ? "bg-green-600" :
                          !user ? "bg-gray-700" :
                          subItem.type === "serviceGate" && !meetsService ? "bg-red-700" :
                          "bg-gray-700 hover:bg-amber-600 cursor-pointer"
                        }`}
                      >
                        {isComplete ? <Check className="w-4 h-4 text-white" /> :
                         !user ? <Lock className="w-3 h-3 text-gray-400" /> :
                         <Circle className="w-3 h-3 text-gray-400" />}
                      </button>
                      <div className="flex-1">
                        <span className={`text-sm ${isComplete ? "text-green-300 line-through" : "text-gray-200"}`}>
                          {subItem.label}
                        </span>
                        {subItem.type === "proofUpload" && !isComplete && (
                          <div className="flex items-center gap-1 mt-1">
                            <Upload className="w-3 h-3 text-amber-500" />
                            <span className="text-[10px] text-amber-500">Proof upload coming soon</span>
                          </div>
                        )}
                        {subItem.type === "serviceGate" && !meetsService && (
                          <Link href="/service-tracker" className="flex items-center gap-1 mt-1 text-red-400 hover:text-red-300">
                            <span className="text-[10px]">Requires {subItem.requiredPointsMin} service points - </span>
                            <span className="text-[10px] underline">Log service hours</span>
                          </Link>
                        )}
                        {subItem.type === "mentorLink" && !isComplete && (
                          <div className="mt-1 space-y-1">
                            <button
                              onClick={() => togglePaulDropdown(`modal-${subItem.id}`)}
                              className="flex items-center gap-1 text-amber-400 hover:text-amber-300 transition-colors"
                              data-testid={`paul-toggle-modal-${subItem.id}`}
                            >
                              <Heart className="w-3 h-3" />
                              <span className="text-[10px]">Find a "Paul"</span>
                              {paulDropdowns.has(`modal-${subItem.id}`)
                                ? <ChevronUp className="w-3 h-3" />
                                : <ChevronDown className="w-3 h-3" />}
                            </button>
                            {paulDropdowns.has(`modal-${subItem.id}`) && (
                              <div className="text-[10px] text-stone-400 bg-amber-900/20 border border-amber-700/30 rounded p-2 leading-relaxed" data-testid="paul-dropdown-modal-text">
                                Find a "Paul". What an interesting life the apostle Paul lived. He experienced so many life-changing experiences and moments.
                              </div>
                            )}
                            <Link href="/mentorship" className="flex items-center gap-1 text-amber-500 hover:text-amber-400">
                              <span className="text-[10px] underline">Request a mentor</span>
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {!user && (
                <div className="mt-4 p-3 bg-amber-900/30 border border-amber-700/50 rounded text-center">
                  <Lock className="w-5 h-5 text-amber-500 mx-auto mb-2" />
                  <p className="text-sm text-amber-300">Login to track your progress</p>
                  <Link href="/login">
                    <Button className="mt-2 bg-amber-700 hover:bg-amber-600 text-white text-sm">
                      Login
                    </Button>
                  </Link>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
