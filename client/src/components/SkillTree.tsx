import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, CheckCircle, Star, ChevronRight, ChevronLeft, X, BookOpen, Hammer, Target, Crosshair, Music, Utensils, Book, Scroll, Users, ShoppingBag, Flame, Tent, Heart, Footprints, Bird, Axe, Zap } from "lucide-react";

import { tribesmanRequirements } from "@/data/frontierTribesman";
import { riflemanRequirements } from "@/data/frontierRifleman";
import { archerRequirements } from "@/data/frontierArcher";
import { cookRequirements } from "@/data/frontierCook";
import { carpenterRequirements } from "@/data/frontierCarpenter";
import { preacherRequirements } from "@/data/frontierPreacher";
import { scrivenerRequirements } from "@/data/frontierScrivener";
import { musicianRequirements } from "@/data/frontierMusician";

interface SimpleReq {
  id: string;
  title: string;
  points: number;
}

interface SkillBranch {
  id: string;
  name: string;
  shortName: string;
  icon: React.ReactNode;
  link: string;
  category: "combat" | "craft" | "wisdom" | "survival";
  totalPoints: number;
  requirements: SimpleReq[];
}

const mapRequirements = (reqs: { id: string; title: string; points: number }[]): SimpleReq[] => 
  reqs.map(r => ({ id: r.id, title: r.title, points: r.points }));

const SKILL_BRANCHES: SkillBranch[] = [
  { id: "tribesman", name: "Frontier Tribesman", shortName: "Tribesman", icon: <Users className="w-5 h-5" />, link: "/tribesman-trail", category: "wisdom", totalPoints: 15, requirements: mapRequirements(tribesmanRequirements) },
  { id: "rifleman", name: "Frontier Rifleman", shortName: "Rifleman", icon: <Crosshair className="w-5 h-5" />, link: "/rifleman-trail", category: "combat", totalPoints: 15, requirements: mapRequirements(riflemanRequirements) },
  { id: "archer", name: "Frontier Archer", shortName: "Archer", icon: <Target className="w-5 h-5" />, link: "/archer-trail", category: "combat", totalPoints: 15, requirements: mapRequirements(archerRequirements) },
  { id: "cook", name: "Frontier Cook", shortName: "Cook", icon: <Utensils className="w-5 h-5" />, link: "/cook-trail", category: "craft", totalPoints: 15, requirements: mapRequirements(cookRequirements) },
  { id: "carpenter", name: "Frontier Carpenter", shortName: "Carpenter", icon: <Hammer className="w-5 h-5" />, link: "/carpenter-trail", category: "craft", totalPoints: 15, requirements: mapRequirements(carpenterRequirements) },
  { id: "preacher", name: "Frontier Preacher", shortName: "Preacher", icon: <Book className="w-5 h-5" />, link: "/preacher-trail", category: "wisdom", totalPoints: 15, requirements: mapRequirements(preacherRequirements) },
  { id: "scrivener", name: "Frontier Scrivener", shortName: "Scrivener", icon: <Scroll className="w-5 h-5" />, link: "/scrivener-trail", category: "wisdom", totalPoints: 15, requirements: mapRequirements(scrivenerRequirements) },
  { id: "musician", name: "Frontier Musician", shortName: "Musician", icon: <Music className="w-5 h-5" />, link: "/musician-trail", category: "wisdom", totalPoints: 15, requirements: mapRequirements(musicianRequirements) },
];

const CATEGORY_COLORS = {
  combat: { bg: "from-red-900/90 to-red-950/90", border: "border-red-500", glow: "shadow-red-500/60", text: "text-red-400", line: "#ef4444", nodeBg: "bg-red-900/80" },
  craft: { bg: "from-orange-900/90 to-orange-950/90", border: "border-orange-500", glow: "shadow-orange-500/60", text: "text-orange-400", line: "#f97316", nodeBg: "bg-orange-900/80" },
  wisdom: { bg: "from-blue-900/90 to-blue-950/90", border: "border-blue-500", glow: "shadow-blue-500/60", text: "text-blue-400", line: "#3b82f6", nodeBg: "bg-blue-900/80" },
  survival: { bg: "from-green-900/90 to-green-950/90", border: "border-green-500", glow: "shadow-green-500/60", text: "text-green-400", line: "#22c55e", nodeBg: "bg-green-900/80" },
};

export default function SkillTree() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [selectedBranch, setSelectedBranch] = useState<SkillBranch | null>(null);
  const [hoveredReq, setHoveredReq] = useState<string | null>(null);

  const { data: skillProgress = {} } = useQuery<Record<string, Record<string, string>>>({
    queryKey: ["skill-progress", user?.id],
    queryFn: async () => {
      const res = await fetch("/api/skill-progress", { credentials: "include" });
      if (!res.ok) return {};
      return res.json();
    },
    enabled: !!user
  });

  const getRequirementStatus = (branchId: string, reqId: string): "not_started" | "in_progress" | "completed" => {
    const trailKey = `${branchId}-trail`;
    const progress = skillProgress[trailKey] || {};
    return (progress[reqId] as "not_started" | "in_progress" | "completed") || "not_started";
  };

  const getBranchCompletion = (branchId: string): { completed: number; total: number; isComplete: boolean; earnedPoints: number } => {
    const branch = SKILL_BRANCHES.find(b => b.id === branchId);
    if (!branch) return { completed: 0, total: 0, isComplete: false, earnedPoints: 0 };
    
    const trailKey = `${branchId}-trail`;
    const progress = skillProgress[trailKey] || {};
    let earnedPoints = 0;
    let completedCount = 0;
    
    branch.requirements.forEach(req => {
      if (progress[req.id] === "completed") {
        completedCount++;
        earnedPoints += req.points;
      }
    });
    
    return { 
      completed: completedCount, 
      total: branch.requirements.length, 
      isComplete: completedCount === branch.requirements.length,
      earnedPoints 
    };
  };

  const renderSkillHub = (branch: SkillBranch, index: number) => {
    const completion = getBranchCompletion(branch.id);
    const colors = CATEGORY_COLORS[branch.category];
    const isSelected = selectedBranch?.id === branch.id;
    
    const angle = (index / SKILL_BRANCHES.length) * Math.PI * 2 - Math.PI / 2;
    const radius = 35;
    const x = 50 + Math.cos(angle) * radius;
    const y = 50 + Math.sin(angle) * radius;

    return (
      <motion.div
        key={branch.id}
        className="absolute z-10"
        style={{ left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)" }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: index * 0.08, type: "spring", stiffness: 200 }}
      >
        <motion.button
          className="relative group cursor-pointer"
          onClick={() => setSelectedBranch(isSelected ? null : branch)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          data-testid={`skill-branch-${branch.id}`}
        >
          <div 
            className={`
              relative w-16 h-16 rounded-full 
              bg-gradient-to-br ${colors.bg}
              border-2 ${colors.border}
              flex items-center justify-center
              transition-all duration-300
              ${isSelected ? "ring-4 ring-amber-400 ring-offset-2 ring-offset-stone-900" : ""}
              ${completion.isComplete ? `shadow-xl ${colors.glow} animate-pulse` : "hover:shadow-lg"}
            `}
          >
            {completion.isComplete && (
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-green-400/40 to-green-600/40 animate-pulse" />
            )}
            
            <div className={`relative z-10 ${completion.isComplete ? "text-green-400" : colors.text}`}>
              {branch.icon}
            </div>
            
            {completion.isComplete ? (
              <motion.div 
                className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-stone-900"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
              >
                <CheckCircle className="w-3 h-3 text-white" />
              </motion.div>
            ) : completion.earnedPoints > 0 && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center border-2 border-stone-900 text-[9px] font-bold text-stone-900">
                {completion.earnedPoints}
              </div>
            )}
          </div>

          <div className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap text-center">
            <span className={`text-[10px] font-semibold ${isSelected ? "text-amber-400" : "text-stone-400"}`}>
              {branch.shortName}
            </span>
          </div>
        </motion.button>
      </motion.div>
    );
  };

  const renderExpandedRequirements = () => {
    if (!selectedBranch) return null;
    
    const colors = CATEGORY_COLORS[selectedBranch.category];
    const branchIndex = SKILL_BRANCHES.findIndex(b => b.id === selectedBranch.id);
    const branchAngle = (branchIndex / SKILL_BRANCHES.length) * Math.PI * 2 - Math.PI / 2;
    const hubRadius = 35;
    const hubX = 50 + Math.cos(branchAngle) * hubRadius;
    const hubY = 50 + Math.sin(branchAngle) * hubRadius;

    return selectedBranch.requirements.map((req, idx) => {
      const status = getRequirementStatus(selectedBranch.id, req.id);
      const isCompleted = status === "completed";
      const isInProgress = status === "in_progress";
      const isHovered = hoveredReq === `${selectedBranch.id}-${req.id}`;
      
      const reqAngle = branchAngle + ((idx - (selectedBranch.requirements.length - 1) / 2) * 0.15);
      const reqRadius = 18 + (idx % 3) * 5;
      const reqX = hubX + Math.cos(reqAngle) * reqRadius;
      const reqY = hubY + Math.sin(reqAngle) * reqRadius;

      return (
        <motion.g key={`req-${selectedBranch.id}-${req.id}`}>
          <motion.line
            x1={`${hubX}%`}
            y1={`${hubY}%`}
            x2={`${reqX}%`}
            y2={`${reqY}%`}
            stroke={isCompleted ? "#22c55e" : isInProgress ? "#f59e0b" : colors.line}
            strokeWidth={isHovered ? 3 : 1.5}
            strokeOpacity={0.6}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.3, delay: idx * 0.02 }}
          />
        </motion.g>
      );
    });
  };

  const renderRequirementNodes = () => {
    if (!selectedBranch) return null;
    
    const colors = CATEGORY_COLORS[selectedBranch.category];
    const branchIndex = SKILL_BRANCHES.findIndex(b => b.id === selectedBranch.id);
    const branchAngle = (branchIndex / SKILL_BRANCHES.length) * Math.PI * 2 - Math.PI / 2;
    const hubRadius = 35;
    const hubX = 50 + Math.cos(branchAngle) * hubRadius;
    const hubY = 50 + Math.sin(branchAngle) * hubRadius;

    return selectedBranch.requirements.map((req, idx) => {
      const status = getRequirementStatus(selectedBranch.id, req.id);
      const isCompleted = status === "completed";
      const isInProgress = status === "in_progress";
      const isHovered = hoveredReq === `${selectedBranch.id}-${req.id}`;
      
      const reqAngle = branchAngle + ((idx - (selectedBranch.requirements.length - 1) / 2) * 0.15);
      const reqRadius = 18 + (idx % 3) * 5;
      const reqX = hubX + Math.cos(reqAngle) * reqRadius;
      const reqY = hubY + Math.sin(reqAngle) * reqRadius;

      return (
        <motion.div
          key={`node-${selectedBranch.id}-${req.id}`}
          className="absolute z-20"
          style={{ left: `${reqX}%`, top: `${reqY}%`, transform: "translate(-50%, -50%)" }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ delay: idx * 0.03, type: "spring", stiffness: 300 }}
        >
          <motion.button
            className="relative group"
            onMouseEnter={() => setHoveredReq(`${selectedBranch.id}-${req.id}`)}
            onMouseLeave={() => setHoveredReq(null)}
            onClick={() => navigate(selectedBranch.link)}
            whileHover={{ scale: 1.2 }}
            data-testid={`req-node-${selectedBranch.id}-${req.id}`}
          >
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold
              border-2 transition-all duration-200
              ${isCompleted 
                ? "bg-green-600 border-green-400 text-white shadow-lg shadow-green-500/40" 
                : isInProgress 
                  ? "bg-amber-600 border-amber-400 text-white shadow-lg shadow-amber-500/40" 
                  : `${colors.nodeBg} ${colors.border} ${colors.text} opacity-80 hover:opacity-100`
              }
            `}>
              {isCompleted ? <CheckCircle className="w-4 h-4" /> : idx + 1}
            </div>

            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, y: 5, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 5, scale: 0.9 }}
                  className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
                >
                  <div className="bg-stone-800 border border-stone-600 rounded-lg p-2 shadow-xl min-w-[160px] max-w-[200px]">
                    <p className="text-xs font-medium text-white truncate">{req.title}</p>
                    <div className="flex items-center justify-between mt-1 text-[10px]">
                      <span className={isCompleted ? "text-green-400" : isInProgress ? "text-amber-400" : "text-stone-400"}>
                        {isCompleted ? "Completed" : isInProgress ? "In Progress" : "Not Started"}
                      </span>
                      <span className="text-amber-400">{req.points} pts</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </motion.div>
      );
    });
  };

  return (
    <div className="relative w-full min-h-[550px] bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950 rounded-xl border border-stone-800 overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#fff" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 5 }}>
        {SKILL_BRANCHES.map((branch, index) => {
          const angle = (index / SKILL_BRANCHES.length) * Math.PI * 2 - Math.PI / 2;
          const radius = 35;
          const x = 50 + Math.cos(angle) * radius;
          const y = 50 + Math.sin(angle) * radius;
          const colors = CATEGORY_COLORS[branch.category];
          const completion = getBranchCompletion(branch.id);
          
          return (
            <motion.line
              key={`line-${branch.id}`}
              x1="50%"
              y1="50%"
              x2={`${x}%`}
              y2={`${y}%`}
              stroke={completion.isComplete ? "#22c55e" : colors.line}
              strokeWidth={selectedBranch?.id === branch.id ? 4 : 2}
              strokeOpacity={0.5}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            />
          );
        })}
        
        <AnimatePresence>
          {selectedBranch && renderExpandedRequirements()}
        </AnimatePresence>
      </svg>

      <div className="absolute top-4 left-4 bg-stone-900/90 backdrop-blur-sm rounded-lg p-3 border border-stone-700 z-30">
        <h4 className="text-xs font-bold text-stone-400 uppercase mb-2">Categories</h4>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-red-500" /><span className="text-red-400">Combat</span></div>
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-orange-500" /><span className="text-orange-400">Craft</span></div>
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-blue-500" /><span className="text-blue-400">Wisdom</span></div>
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-green-500" /><span className="text-green-400">Survival</span></div>
        </div>
      </div>

      {selectedBranch && (
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute top-4 right-4 bg-stone-900/95 backdrop-blur-sm rounded-lg p-3 border border-stone-700 z-30 max-w-[200px]"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${CATEGORY_COLORS[selectedBranch.category].bg} border ${CATEGORY_COLORS[selectedBranch.category].border} flex items-center justify-center ${CATEGORY_COLORS[selectedBranch.category].text}`}>
              {selectedBranch.icon}
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">{selectedBranch.shortName}</h4>
              <p className="text-[10px] text-stone-400">{getBranchCompletion(selectedBranch.id).earnedPoints}/{selectedBranch.totalPoints} pts</p>
            </div>
          </div>
          <button
            onClick={() => navigate(selectedBranch.link)}
            className="w-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium py-1.5 px-3 rounded transition-colors flex items-center justify-center gap-1"
            data-testid="button-go-to-trail"
          >
            Open Trail <ChevronRight className="w-3 h-3" />
          </button>
        </motion.div>
      )}

      <motion.div
        className="absolute z-10"
        style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200 }}
      >
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-700/90 to-amber-900/90 border-4 border-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
          <div className="text-center">
            <Star className="w-6 h-6 text-amber-300 mx-auto" />
            <span className="text-[9px] text-amber-200 font-bold uppercase">Skills</span>
          </div>
        </div>
      </motion.div>

      {SKILL_BRANCHES.map((branch, index) => renderSkillHub(branch, index))}
      
      <AnimatePresence>
        {renderRequirementNodes()}
      </AnimatePresence>

      {!user && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-amber-900/30 text-amber-500 px-4 py-2 rounded-full border border-amber-900/50 text-sm flex items-center gap-2 z-30">
          <Lock className="w-4 h-4" />
          <span>Login to track your progress</span>
        </div>
      )}

      {selectedBranch && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute bottom-4 left-4 bg-stone-800 hover:bg-stone-700 text-stone-300 px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 z-30 border border-stone-700"
          onClick={() => setSelectedBranch(null)}
          data-testid="button-close-expanded"
        >
          <ChevronLeft className="w-3 h-3" /> Back to all skills
        </motion.button>
      )}
    </div>
  );
}
