import { useState, useEffect, useRef } from "react";
import { useLocation, Link } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";

import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { Requirement, RequirementStatus, tribesmanRequirements } from "@/data/frontierTribesman";
import { scrivenerRequirements } from "@/data/frontierScrivener";
import { riflemanRequirements } from "@/data/frontierRifleman";
import { preacherRequirements } from "@/data/frontierPreacher";
import { trekkerRequirements } from "@/data/frontierTrekker";
import { tradesmanRequirements } from "@/data/frontierTradesman";
import { soldierRequirements } from "@/data/frontierSoldier";
import { skinnerRequirements } from "@/data/frontierSkinner";
import { carpenterRequirements } from "@/data/frontierCarpenter";
import { musicianRequirements } from "@/data/frontierMusician";
import { knifemanRequirements } from "@/data/frontierKnifeman";
import { hunterRequirements } from "@/data/frontierHunter";
import { hawkmanRequirements } from "@/data/frontierHawkman";
import { cookRequirements } from "@/data/frontierCook";
import { blacksmithRequirements } from "@/data/frontierBlacksmith";
import { archerRequirements } from "@/data/frontierArcher";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, Clock, Flame, Info, Lock, Map as MapIcon, RefreshCw, Trophy, Download, Link2, ArrowLeft, Save, Loader2 } from "lucide-react";
import { 
  getSharedRequirements, 
  markSharedRequirement, 
  unmarkSharedRequirement, 
  isSharedRequirementComplete,
  getCompletedSharedRequirementInfo
} from "@/lib/sharedRequirements";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

const TRAIL_DATA: Record<string, { title: string; requirements: Requirement[]; target: number }> = {
  "tribesman-trail": { title: "Frontier Tribesman Trail", requirements: tribesmanRequirements, target: 15 },
  "scrivener-trail": { title: "Frontier Scrivener Trail", requirements: scrivenerRequirements, target: 15 },
  "rifleman-trail": { title: "Frontier Rifleman Trail", requirements: riflemanRequirements, target: 15 },
  "preacher-trail": { title: "Frontier Preacher Trail", requirements: preacherRequirements, target: 15 },
  "trekker-trail": { title: "Frontier Trekker Trail", requirements: trekkerRequirements, target: 15 },
  "tradesman-trail": { title: "Frontier Tradesman Trail", requirements: tradesmanRequirements, target: 15 },
  "soldier-trail": { title: "Frontier Soldier Trail", requirements: soldierRequirements, target: 15 },
  "skinner-trail": { title: "Frontier Skinner Trail", requirements: skinnerRequirements, target: 15 },
  "carpenter-trail": { title: "Frontier Carpenter Trail", requirements: carpenterRequirements, target: 15 },
  "musician-trail": { title: "Frontier Musician Trail", requirements: musicianRequirements, target: 15 },
  "knifeman-trail": { title: "Frontier Knifeman Trail", requirements: knifemanRequirements, target: 15 },
  "hunter-trail": { title: "Frontier Hunter Trail", requirements: hunterRequirements, target: 15 },
  "hawkman-trail": { title: "Frontier Hawkman Trail", requirements: hawkmanRequirements, target: 15 },
  "cook-trail": { title: "Frontier Cook Trail", requirements: cookRequirements, target: 15 },
  "blacksmith-trail": { title: "Frontier Blacksmith Trail", requirements: blacksmithRequirements, target: 15 },
  "archer-trail": { title: "Frontier Archer Trail", requirements: archerRequirements, target: 15 },
};

// --- Components ---

const ProgressBar = ({ current, total }: { current: number; total: number }) => {
  const percentage = Math.min(100, (current / total) * 100);
  
  return (
    <div className="w-full max-w-md mx-auto mb-8">
      <div className="flex justify-between text-sm uppercase tracking-widest font-bold mb-2 text-primary">
        <span>Progress</span>
        <span>{current} / {total} Points</span>
      </div>
      <div className="h-4 bg-secondary/50 rounded-full overflow-hidden border border-white/10">
        <motion.div 
          className="h-full bg-primary relative"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
        </motion.div>
      </div>
    </div>
  );
};

const RequirementNode = ({ 
  req, 
  status, 
  onClick, 
  index, 
  total 
}: { 
  req: Requirement; 
  status: RequirementStatus; 
  onClick: () => void; 
  index: number; 
  total: number;
}) => {
  // Calculate position along a sine wave path
  // x goes from 10% to 90%
  // y follows sine wave
  
  const isLeft = index % 2 === 0;
  
  // Status styling
  const statusColors = {
    not_started: "bg-card border-white/20 text-gray-400",
    in_progress: "bg-secondary border-accent text-accent shadow-[0_0_15px_rgba(234,179,8,0.3)]",
    completed: "bg-primary border-primary text-white shadow-[0_0_15px_rgba(234,88,12,0.5)]"
  };

  const Icon = req.icon;

  return (
    <motion.div 
      className={`relative flex items-center mb-16 ${isLeft ? 'flex-row' : 'flex-row-reverse'}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      {/* Connector Line (visual only, simplified) */}
      <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-white/5 -translate-x-1/2 -z-10 hidden md:block" />

      {/* The Node Bubble */}
      <div 
        className={`
          w-16 h-16 md:w-20 md:h-20 rounded-full border-4 flex items-center justify-center cursor-pointer z-10 transition-all duration-300 transform hover:scale-110
          ${statusColors[status]}
        `}
        onClick={onClick}
      >
        <Icon className="w-6 h-6 md:w-8 md:h-8" />
        {status === "completed" && (
          <div className="absolute -top-1 -right-1 bg-white text-primary rounded-full p-0.5">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Label Card */}
      <div 
        className={`
          w-[calc(50%-3rem)] p-4 rounded bg-card/80 backdrop-blur border border-white/10 hover:border-primary/30 transition-colors cursor-pointer
          mx-4 md:mx-8
        `}
        onClick={onClick}
      >
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-display font-bold text-white text-sm md:text-lg leading-tight">{req.title}</h3>
          <span className="text-xs font-bold px-2 py-0.5 rounded bg-white/10 text-primary whitespace-nowrap">
            {req.points} PTS
          </span>
        </div>
        <p className="text-xs text-gray-400 uppercase tracking-wider">{req.category}</p>
      </div>
    </motion.div>
  );
};

const RequirementModal = ({ 
  req, 
  isOpen, 
  onClose, 
  status, 
  onUpdateStatus,
  currentTrailTitle,
  isGuest
}: { 
  req: Requirement | null; 
  isOpen: boolean; 
  onClose: () => void; 
  status: RequirementStatus;
  onUpdateStatus: (status: RequirementStatus) => void;
  currentTrailTitle: string;
  isGuest: boolean;
}) => {
  if (!req) return null;

  const Icon = req.icon;
  const sharedInfo = getCompletedSharedRequirementInfo(req.title);
  const isSharedFromOther = sharedInfo && sharedInfo.completedInTrail !== currentTrailTitle;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-card border-white/10 text-white max-w-md w-full">
        <DialogHeader>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-full bg-secondary/30 text-primary border border-primary/20">
              <Icon className="w-8 h-8" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-display font-bold">{req.title}</DialogTitle>
              <DialogDescription className="text-gray-400 flex items-center gap-2 mt-1 flex-wrap">
                <span className="bg-primary/20 text-primary px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">{req.category}</span>
                <span className="text-white/50">•</span>
                <span className="text-white font-bold">{req.points} Points</span>
                {isSharedFromOther && (
                  <>
                    <span className="text-white/50">•</span>
                    <span className="text-green-400 text-xs flex items-center gap-1">
                      <Link2 className="w-3 h-3" /> 
                      Shared
                    </span>
                  </>
                )}
              </DialogDescription>
            </div>
          </div>
          {isSharedFromOther && (
            <div className="bg-green-900/20 border border-green-700/30 rounded-lg p-3 mb-2">
              <p className="text-sm text-green-300 flex items-center gap-2">
                <Link2 className="w-4 h-4" />
                This requirement was completed in <strong>{sharedInfo.completedInTrail}</strong> and automatically credited here.
              </p>
            </div>
          )}
        </DialogHeader>

        <div className="space-y-6 py-4">
          {req.materials && (
            <div className="bg-secondary/10 border border-secondary/20 p-4 rounded-lg">
              <h4 className="text-sm font-bold uppercase tracking-widest text-primary mb-3 flex items-center gap-2">
                MATERIALS YOU NEED:
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-gray-300 text-sm md:text-base font-serif">
                {req.materials.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
              <Info className="w-4 h-4" /> What to Do
            </h4>
            <p className="text-gray-300 font-serif leading-relaxed text-sm md:text-base">
              {req.whatToDo}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
              <Trophy className="w-4 h-4" /> What It Builds
            </h4>
            <ul className="list-disc pl-5 space-y-1 text-gray-300 text-sm md:text-base font-serif">
              {req.whatItBuilds.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          {req.safetyNotes && (
            <div className="bg-red-950/20 border border-red-500/20 p-3 rounded">
              <h4 className="text-xs font-bold uppercase tracking-widest text-red-400 mb-2 flex items-center gap-2">
                <Flame className="w-3 h-3" /> Safety Notes
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-red-200/80 text-xs md:text-sm">
                {req.safetyNotes.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:justify-between border-t border-white/10 pt-4 mt-2">
          {isGuest ? (
            <div className="w-full text-center py-2">
              <div className="flex items-center justify-center gap-2 text-gray-400 mb-2">
                <Lock className="w-4 h-4" />
                <span className="text-sm font-serif">Login to track your progress</span>
              </div>
              <Link href="/login">
                <Button size="sm" className="bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase text-xs">
                  Login
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex gap-2 w-full">
               <Button 
                  variant="outline" 
                  className={`flex-1 border-white/20 hover:bg-white/10 ${status === 'not_started' ? 'bg-white/10 text-white' : 'text-gray-400'}`}
                  onClick={() => onUpdateStatus('not_started')}
                >
                  Not Started
                </Button>
                <Button 
                  variant="outline" 
                  className={`flex-1 border-accent/20 hover:bg-accent/10 hover:text-accent ${status === 'in_progress' ? 'bg-accent/20 text-accent border-accent' : 'text-gray-400'}`}
                  onClick={() => onUpdateStatus('in_progress')}
                >
                  In Progress
                </Button>
                <Button 
                  className={`flex-1 ${status === 'completed' ? 'bg-primary hover:bg-primary/90' : 'bg-white/5 hover:bg-primary/50 text-gray-300 hover:text-white'}`}
                  onClick={() => {
                    onUpdateStatus('completed');
                    if (status !== 'completed') {
                      confetti({
                        particleCount: 50,
                        spread: 60,
                        origin: { y: 0.7 },
                        colors: ['#ea580c', '#ffffff']
                      });
                    }
                    onClose();
                  }}
                >
                  Completed
                </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// --- Main Page ---

export default function TribesmanTrail() {
  const [location, navigate] = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // Extract trail type from URL or default to tribesman
  const trailKey = location.startsWith('/') ? location.substring(1) : location;
  const currentTrail = TRAIL_DATA[trailKey] || TRAIL_DATA["tribesman-trail"];
  
  const [progress, setProgress] = useState<Record<string, RequirementStatus>>({});
  const [selectedReq, setSelectedReq] = useState<Requirement | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const submissionInProgressRef = useRef(false);
  
  // Check if this trail was already submitted for approval
  useEffect(() => {
    const submitted = localStorage.getItem(`trailSubmitted_${trailKey}`);
    if (submitted) setHasSubmitted(true);
  }, [trailKey]);
  
  // Mutation to submit trail completion for approval
  const submitTrailMutation = useMutation({
    mutationFn: async (payload: { trailId: string; trailTitle: string; pointsEarned: number; completedRequirements: string[] }) => {
      const res = await fetch("/api/trail-completion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to submit trail for approval");
      }
      return res.json();
    },
    onSuccess: () => {
      localStorage.setItem(`trailSubmitted_${trailKey}`, "true");
      setHasSubmitted(true);
      submissionInProgressRef.current = false;
      queryClient.invalidateQueries({ queryKey: ["change-requests"] });
      queryClient.invalidateQueries({ queryKey: ["all-pending-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/my-trail-submissions"] });
      toast.success("Skill trail completed! Sent for leader approval.");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to submit trail for approval");
      submissionInProgressRef.current = false;
    }
  });

  // Fetch skill progress from database
  const { data: dbProgress, isLoading: isLoadingProgress } = useQuery<{ trailKey: string; itemStatuses: Record<string, string> }>({
    queryKey: ["skill-progress", trailKey, user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/skill-progress/${trailKey}`, { credentials: "include" });
      if (!res.ok) return { trailKey, itemStatuses: {} };
      return res.json();
    },
    enabled: !!user
  });

  // Save skill progress to database
  const saveProgressMutation = useMutation({
    mutationFn: async (itemStatuses: Record<string, RequirementStatus>) => {
      const res = await fetch(`/api/skill-progress/${trailKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ itemStatuses })
      });
      if (!res.ok) throw new Error("Failed to save progress");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["skill-progress"] });
    }
  });

  // Load progress from database on mount (with localStorage fallback), with shared requirement sync
  useEffect(() => {
    if (isLoadingProgress) return;
    
    let baseProgress: Record<string, RequirementStatus> = {};
    
    // First try database progress
    if (dbProgress?.itemStatuses && Object.keys(dbProgress.itemStatuses).length > 0) {
      baseProgress = dbProgress.itemStatuses as Record<string, RequirementStatus>;
    } else {
      // Fallback to localStorage
      const saved = localStorage.getItem(`frontierProgress_${trailKey}`);
      if (saved) {
        try {
          baseProgress = JSON.parse(saved);
        } catch (e) {
          console.error("Failed to parse progress", e);
        }
      } else if (trailKey === "tribesman-trail") {
        const legacy = localStorage.getItem("frontierTribesmanProgress");
        if (legacy) baseProgress = JSON.parse(legacy);
      }
    }
    
    // Check shared requirements and auto-complete matching ones
    const sharedReqs = getSharedRequirements();
    currentTrail.requirements.forEach(req => {
      if (sharedReqs[req.title] && baseProgress[req.id] !== "completed") {
        baseProgress[req.id] = "completed";
      }
    });
    
    setProgress(baseProgress);
    localStorage.setItem(`frontierProgress_${trailKey}`, JSON.stringify(baseProgress));
  }, [trailKey, currentTrail.requirements, dbProgress, isLoadingProgress]);

  // Save progress and sync shared requirements
  const updateProgress = (id: string, status: RequirementStatus) => {
    if (!user) return;
    const newProgress = { ...progress, [id]: status };
    setProgress(newProgress);
    localStorage.setItem(`frontierProgress_${trailKey}`, JSON.stringify(newProgress));
    
    // Save to database
    saveProgressMutation.mutate(newProgress);
    
    // Sync with shared requirements
    const req = currentTrail.requirements.find(r => r.id === id);
    if (req) {
      if (status === "completed") {
        markSharedRequirement(req.title, currentTrail.title);
      } else {
        unmarkSharedRequirement(req.title);
      }
    }
    
    // Check if trail is now complete and auto-submit for approval
    const newPointsEarned = currentTrail.requirements.reduce((acc, r) => {
      if (newProgress[r.id] === "completed") return acc + r.points;
      return acc;
    }, 0);
    
    if (newPointsEarned >= currentTrail.target && !hasSubmitted && !submissionInProgressRef.current) {
      // Trail just became complete - submit for approval
      setTimeout(() => {
        if (!hasSubmitted && !submissionInProgressRef.current) {
          submissionInProgressRef.current = true;
          const completedRequirements = currentTrail.requirements
            .filter(r => newProgress[r.id] === "completed")
            .map(r => r.title);
          
          submitTrailMutation.mutate({
            trailId: trailKey,
            trailTitle: currentTrail.title,
            pointsEarned: newPointsEarned,
            completedRequirements
          });
        }
      }, 500);
    }
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to reset all progress? This cannot be undone.")) {
      setProgress({});
      localStorage.removeItem(`frontierProgress_${trailKey}`);
      localStorage.removeItem(`trailSubmitted_${trailKey}`);
      setHasSubmitted(false);
      submissionInProgressRef.current = false;
      if (trailKey === "tribesman-trail") localStorage.removeItem("frontierTribesmanProgress");
      
      // Clear from database
      saveProgressMutation.mutate({});
    }
  };
  
  // Submit trail completion for approval
  const submitTrailForApproval = () => {
    if (hasSubmitted || submitTrailMutation.isPending || submissionInProgressRef.current) return;
    
    submissionInProgressRef.current = true;
    
    const completedRequirements = currentTrail.requirements
      .filter(req => progress[req.id] === "completed")
      .map(req => req.title);
    
    submitTrailMutation.mutate({
      trailId: trailKey,
      trailTitle: currentTrail.title,
      pointsEarned,
      completedRequirements
    });
  };
  
  // Handle Save & Return
  const handleSaveAndReturn = () => {
    if (isComplete && !hasSubmitted) {
      submitTrailForApproval();
    }
    toast.success("Progress saved!");
    navigate("/resources");
  };

  // Calculate points
  const pointsEarned = currentTrail.requirements.reduce((acc, req) => {
    if (progress[req.id] === "completed") {
      return acc + req.points;
    }
    return acc;
  }, 0);

  const TARGET_POINTS = currentTrail.target;
  const completionPercentage = Math.min(100, (pointsEarned / TARGET_POINTS) * 100);
  const isComplete = pointsEarned >= TARGET_POINTS;

  // Trigger celebration when complete
  useEffect(() => {
    if (isComplete && !showSummary) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [isComplete]);

  const handleDownloadSummary = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${currentTrail.title} Record</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Inter:wght@400;600&display=swap');
            
            body { 
              font-family: 'Inter', sans-serif; 
              padding: 40px; 
              max-width: 800px; 
              margin: 0 auto; 
              color: #1a1a1a;
              line-height: 1.5;
            }
            .header { 
              text-align: center; 
              border-bottom: 2px solid #1a1a1a; 
              padding-bottom: 20px; 
              margin-bottom: 40px; 
            }
            .logo { 
              font-family: 'Cinzel', serif; 
              font-size: 24px; 
              font-weight: 700; 
              text-transform: uppercase; 
              letter-spacing: 2px; 
              color: #ea580c;
            }
            .sub-logo { 
              font-size: 12px; 
              text-transform: uppercase; 
              letter-spacing: 4px; 
              margin-top: 5px; 
              font-weight: 600;
              color: #555;
            }
            .title { 
              font-family: 'Cinzel', serif;
              font-size: 32px; 
              font-weight: 700; 
              margin: 0 0 10px; 
              text-align: center; 
            }
            .subtitle {
              text-align: center;
              font-size: 16px;
              color: #666;
              margin-bottom: 40px;
            }
            .summary-box {
              background: #f9f9f9;
              border: 1px solid #eee;
              border-radius: 8px;
              padding: 20px;
              margin-bottom: 40px;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }
            .summary-stat {
              text-align: center;
            }
            .stat-value {
              font-size: 24px;
              font-weight: 700;
              color: #ea580c;
              font-family: 'Cinzel', serif;
            }
            .stat-label {
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 1px;
              color: #666;
            }
            .section { margin-bottom: 30px; }
            .section-title { 
              font-size: 14px; 
              font-weight: 700; 
              text-transform: uppercase; 
              letter-spacing: 1px;
              border-bottom: 1px solid #e5e5e5; 
              padding-bottom: 10px; 
              margin-bottom: 20px; 
              color: #333;
            }
            .grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
            }
            .item { 
              display: flex; 
              align-items: flex-start; 
              padding: 10px;
              border: 1px solid #eee;
              border-radius: 4px;
              background: #fff;
              page-break-inside: avoid;
            }
            .item.completed {
              background: #fff7ed;
              border-color: #fdba74;
            }
            .checkbox { 
              width: 20px; 
              height: 20px; 
              border: 2px solid #ddd;
              border-radius: 4px; 
              margin-right: 12px; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              font-size: 14px;
              flex-shrink: 0;
              margin-top: 2px;
            }
            .item.completed .checkbox {
              background: #ea580c;
              border-color: #ea580c;
              color: white;
            }
            .item-content { flex: 1; }
            .item-title { 
              font-weight: 600; 
              font-size: 14px;
              margin-bottom: 2px;
            }
            .item-meta { 
              font-size: 11px; 
              color: #666; 
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .points-badge { 
              font-size: 10px; 
              font-weight: 700; 
              background: #f3f4f6; 
              padding: 2px 6px; 
              border-radius: 4px; 
              margin-left: 8px; 
              color: #4b5563;
            }
            .signatures { 
              margin-top: 60px; 
              display: grid; 
              grid-template-columns: 1fr 1fr; 
              gap: 60px; 
              page-break-inside: avoid; 
            }
            .sig-line { 
              border-top: 1px solid #000; 
              padding-top: 10px; 
              font-size: 12px; 
              text-transform: uppercase;
              letter-spacing: 1px;
              text-align: center;
              color: #666;
            }
            @media print {
              body { padding: 0; margin: 2cm; }
              .no-print { display: none; }
              .item { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">Frontiersmen Camping Fellowship</div>
            <div class="sub-logo">Ad Dare Servire</div>
          </div>

          <h1 class="title">${currentTrail.title} Record</h1>
          <p class="subtitle">Official Progress Report & Application</p>

          <div class="summary-box">
            <div class="summary-stat">
              <div class="stat-value">${new Date().toLocaleDateString()}</div>
              <div class="stat-label">Date Generated</div>
            </div>
            <div class="summary-stat">
              <div class="stat-value">${pointsEarned} / ${TARGET_POINTS}</div>
              <div class="stat-label">Total Points</div>
            </div>
            <div class="summary-stat">
              <div class="stat-value" style="color: ${isComplete ? '#16a34a' : '#ea580c'}">
                ${isComplete ? 'COMPLETE' : 'IN PROGRESS'}
              </div>
              <div class="stat-label">Status</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Requirements Checklist</div>
            <div class="grid">
              ${currentTrail.requirements.map(req => {
                const isDone = progress[req.id] === 'completed';
                return `
                  <div class="item ${isDone ? 'completed' : ''}">
                    <div class="checkbox">${isDone ? '✓' : ''}</div>
                    <div class="item-content">
                      <div class="item-title">
                        ${req.title}
                        <span class="points-badge">${req.points} PTS</span>
                      </div>
                      <div class="item-meta">${req.category}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="signatures">
            <div class="sig-block">
              <div class="sig-line">Applicant Signature & Date</div>
            </div>
            <div class="sig-block">
              <div class="sig-line">Chapter Officer Signature & Date</div>
            </div>
          </div>
          
          <script>
            window.onload = () => { setTimeout(() => window.print(), 500); }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <AppLayout>
      <div className="min-h-screen bg-background relative overflow-hidden">
         <div 
            className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay fixed"
            style={{ backgroundImage: `url(${woodTexture})` }}
          />

        <div className="container mx-auto px-6 py-12 relative z-10">
          
          {/* Header */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-4 drop-shadow-lg">
                {currentTrail.title}
              </h1>
              <p className="text-xl text-gray-400 font-serif mb-8 max-w-2xl mx-auto">
                Earn points by completing challenges. Reach {TARGET_POINTS} points to finish the trail.
              </p>
              
              <ProgressBar current={pointsEarned} total={TARGET_POINTS} />

              {!user && (
                <div className="bg-amber-900/20 border border-amber-700/30 rounded-lg px-4 py-3 mb-4 max-w-md mx-auto flex items-center justify-center gap-3">
                  <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-sm text-amber-300 font-serif">Login to track your progress</span>
                  <Link href="/login">
                    <Button size="sm" variant="outline" className="border-amber-500/50 text-amber-400 hover:bg-amber-500/10 text-xs uppercase tracking-widest ml-2">
                      Login
                    </Button>
                  </Link>
                </div>
              )}

              {user && (
                <div className="flex justify-center gap-4 flex-wrap">
                  <Button 
                    size="sm" 
                    onClick={handleSaveAndReturn}
                    className="bg-primary hover:bg-primary/90 text-white text-xs uppercase tracking-widest"
                    data-testid="button-save-return"
                  >
                    <Save className="w-3 h-3 mr-2" /> Save & Return
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleReset}
                    className="text-gray-500 hover:text-red-400 border-white/5 hover:border-red-500/30 text-xs uppercase tracking-widest"
                  >
                    <RefreshCw className="w-3 h-3 mr-2" /> Reset Trail
                  </Button>
                </div>
              )}
              {isComplete && !hasSubmitted && user && (
                <p className="text-green-400 text-sm mt-4">
                  Trail complete! Click "Save & Return" to submit for approval.
                </p>
              )}
              {hasSubmitted && (
                <p className="text-amber-400 text-sm mt-4">
                  Trail submitted for approval - pending review.
                </p>
              )}
            </motion.div>
          </div>

          {/* The Trail */}
          <div className="max-w-3xl mx-auto relative pb-32">
            {/* Trail Line - SVG */}
            {/* This is a simple vertical line for mobile, simplified path for desktop */}
            
            <div className="space-y-4">
              {currentTrail.requirements.map((req, index) => (
                <RequirementNode 
                  key={req.id}
                  req={req}
                  status={progress[req.id] || "not_started"}
                  onClick={() => setSelectedReq(req)}
                  index={index}
                  total={currentTrail.requirements.length}
                />
              ))}
            </div>

            {/* End of Trail Campfire */}
            <motion.div 
              className="flex flex-col items-center justify-center mt-20"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <div className={`
                relative w-32 h-32 rounded-full flex items-center justify-center border-4 transition-all duration-1000
                ${isComplete 
                  ? 'bg-primary/20 border-primary shadow-[0_0_50px_rgba(234,88,12,0.6)]' 
                  : 'bg-black/50 border-gray-700 grayscale opacity-50'}
              `}>
                 <Flame className={`w-16 h-16 ${isComplete ? 'text-primary animate-pulse' : 'text-gray-600'}`} />
                 {isComplete && (
                   <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse"></div>
                 )}
                 {!isComplete && (
                   <Lock className="absolute w-8 h-8 text-white/50" />
                 )}
              </div>
              
              <h2 className={`
                mt-6 text-3xl font-display font-bold uppercase tracking-widest transition-colors duration-500
                ${isComplete ? 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]' : 'text-gray-700'}
              `}>
                {isComplete ? "Trail Complete" : "Keep Climbing"}
              </h2>
              
              {isComplete && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mt-6"
                >
                  <Button 
                    size="lg" 
                    className="bg-primary hover:bg-primary/90 text-white font-bold tracking-wider uppercase shadow-lg shadow-primary/20"
                    onClick={handleDownloadSummary}
                  >
                    <Download className="w-5 h-5 mr-2" /> Download Summary
                  </Button>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      <RequirementModal 
        req={selectedReq}
        isOpen={!!selectedReq}
        onClose={() => setSelectedReq(null)}
        status={selectedReq ? (progress[selectedReq.id] || "not_started") : "not_started"}
        onUpdateStatus={(status) => {
          if (selectedReq) updateProgress(selectedReq.id, status);
        }}
        currentTrailTitle={currentTrail.title}
        isGuest={!user}
      />
    </AppLayout>
  );
}
