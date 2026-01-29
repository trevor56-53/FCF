import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, CheckCircle, Star, Zap, Target, Flame, Sword, Book, Music, Hammer, Axe, Crosshair, Footprints, ShoppingBag, Users, Utensils, Bird, Scroll } from "lucide-react";

interface SkillNode {
  id: string;
  name: string;
  shortName: string;
  icon: React.ReactNode;
  link: string;
  category: "combat" | "craft" | "wisdom" | "survival";
  x: number;
  y: number;
  connections: string[];
  tier: number;
}

const SKILL_NODES: SkillNode[] = [
  // Tier 1 - Core Skills (center)
  { id: "tribesman", name: "Frontier Tribesman", shortName: "Tribesman", icon: <Users className="w-6 h-6" />, link: "/tribesman-trail", category: "wisdom", x: 50, y: 50, connections: ["rifleman", "archer", "cook", "carpenter", "preacher", "scrivener"], tier: 1 },
  
  // Tier 2 - Combat Branch (top)
  { id: "rifleman", name: "Frontier Rifleman", shortName: "Rifleman", icon: <Crosshair className="w-6 h-6" />, link: "/rifleman-trail", category: "combat", x: 25, y: 20, connections: ["soldier", "hunter"], tier: 2 },
  { id: "archer", name: "Frontier Archer", shortName: "Archer", icon: <Target className="w-6 h-6" />, link: "/archer-trail", category: "combat", x: 75, y: 20, connections: ["hawkman", "knifeman"], tier: 2 },
  
  // Tier 2 - Craft Branch (sides)
  { id: "carpenter", name: "Frontier Carpenter", shortName: "Carpenter", icon: <Hammer className="w-6 h-6" />, link: "/carpenter-trail", category: "craft", x: 15, y: 50, connections: ["blacksmith"], tier: 2 },
  { id: "cook", name: "Frontier Cook", shortName: "Cook", icon: <Utensils className="w-6 h-6" />, link: "/cook-trail", category: "craft", x: 85, y: 50, connections: ["skinner"], tier: 2 },
  
  // Tier 2 - Wisdom Branch (bottom)
  { id: "preacher", name: "Frontier Preacher", shortName: "Preacher", icon: <Book className="w-6 h-6" />, link: "/preacher-trail", category: "wisdom", x: 30, y: 80, connections: ["musician"], tier: 2 },
  { id: "scrivener", name: "Frontier Scrivener", shortName: "Scrivener", icon: <Scroll className="w-6 h-6" />, link: "/scrivener-trail", category: "wisdom", x: 70, y: 80, connections: ["tradesman"], tier: 2 },
  
  // Tier 3 - Advanced Combat
  { id: "soldier", name: "Frontier Soldier", shortName: "Soldier", icon: <Sword className="w-6 h-6" />, link: "/soldier-trail", category: "combat", x: 10, y: 10, connections: [], tier: 3 },
  { id: "hunter", name: "Frontier Hunter", shortName: "Hunter", icon: <Crosshair className="w-6 h-6" />, link: "/hunter-trail", category: "combat", x: 40, y: 10, connections: [], tier: 3 },
  { id: "hawkman", name: "Frontier Hawkman", shortName: "Hawkman", icon: <Bird className="w-6 h-6" />, link: "/hawkman-trail", category: "combat", x: 60, y: 10, connections: [], tier: 3 },
  { id: "knifeman", name: "Frontier Knifeman", shortName: "Knifeman", icon: <Axe className="w-6 h-6" />, link: "/knifeman-trail", category: "combat", x: 90, y: 10, connections: [], tier: 3 },
  
  // Tier 3 - Advanced Craft
  { id: "blacksmith", name: "Frontier Blacksmith", shortName: "Blacksmith", icon: <Flame className="w-6 h-6" />, link: "/blacksmith-trail", category: "craft", x: 5, y: 35, connections: [], tier: 3 },
  { id: "skinner", name: "Frontier Skinner", shortName: "Skinner", icon: <Zap className="w-6 h-6" />, link: "/skinner-trail", category: "craft", x: 95, y: 35, connections: [], tier: 3 },
  
  // Tier 3 - Advanced Wisdom/Survival
  { id: "musician", name: "Frontier Musician", shortName: "Musician", icon: <Music className="w-6 h-6" />, link: "/musician-trail", category: "wisdom", x: 15, y: 90, connections: [], tier: 3 },
  { id: "tradesman", name: "Frontier Tradesman", shortName: "Tradesman", icon: <ShoppingBag className="w-6 h-6" />, link: "/tradesman-trail", category: "wisdom", x: 85, y: 90, connections: [], tier: 3 },
  { id: "trekker", name: "Frontier Trekker", shortName: "Trekker", icon: <Footprints className="w-6 h-6" />, link: "/trekker-trail", category: "survival", x: 50, y: 90, connections: [], tier: 3 },
];

const CATEGORY_COLORS = {
  combat: { bg: "from-red-900/80 to-red-950/80", border: "border-red-500", glow: "shadow-red-500/50", text: "text-red-400" },
  craft: { bg: "from-orange-900/80 to-orange-950/80", border: "border-orange-500", glow: "shadow-orange-500/50", text: "text-orange-400" },
  wisdom: { bg: "from-blue-900/80 to-blue-950/80", border: "border-blue-500", glow: "shadow-blue-500/50", text: "text-blue-400" },
  survival: { bg: "from-green-900/80 to-green-950/80", border: "border-green-500", glow: "shadow-green-500/50", text: "text-green-400" },
};

export default function SkillTree() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<SkillNode | null>(null);

  const { data: skillProgress = {} } = useQuery<Record<string, Record<string, string>>>({
    queryKey: ["skill-progress", user?.id],
    queryFn: async () => {
      const res = await fetch("/api/skill-progress", { credentials: "include" });
      if (!res.ok) return {};
      return res.json();
    },
    enabled: !!user
  });

  const SKILL_TOTALS: Record<string, number> = {
    tribesman: 15, rifleman: 15, archer: 15, cook: 15, carpenter: 15,
    preacher: 15, scrivener: 15, soldier: 15, hunter: 15, hawkman: 15,
    knifeman: 15, blacksmith: 15, skinner: 15, musician: 15, tradesman: 15, trekker: 15
  };

  const getSkillCompletion = (skillId: string): { completed: number; total: number; isComplete: boolean } => {
    const trailKey = `${skillId}-trail`;
    const progress = skillProgress[trailKey] || {};
    const completed = Object.values(progress).filter(s => s === "completed").length;
    const total = SKILL_TOTALS[skillId] || 15;
    return { completed, total, isComplete: completed >= total };
  };

  const getNodeById = (id: string) => SKILL_NODES.find(n => n.id === id);

  const renderConnections = () => {
    const lines: React.ReactElement[] = [];
    
    SKILL_NODES.forEach(node => {
      node.connections.forEach(targetId => {
        const target = getNodeById(targetId);
        if (!target) return;
        
        const isHovered = hoveredSkill === node.id || hoveredSkill === targetId;
        const sourceComplete = getSkillCompletion(node.id).isComplete;
        const targetComplete = getSkillCompletion(targetId).isComplete;
        const isActive = sourceComplete || targetComplete;
        
        lines.push(
          <motion.line
            key={`${node.id}-${targetId}`}
            x1={`${node.x}%`}
            y1={`${node.y}%`}
            x2={`${target.x}%`}
            y2={`${target.y}%`}
            stroke={isActive ? "#f59e0b" : isHovered ? "#94a3b8" : "#374151"}
            strokeWidth={isHovered ? 3 : 2}
            strokeDasharray={isActive ? "0" : "5,5"}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: isHovered ? 1 : 0.6 }}
            transition={{ duration: 0.5 }}
            className="transition-all duration-300"
          />
        );
      });
    });
    
    return lines;
  };

  return (
    <div className="relative w-full min-h-[700px] bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950 rounded-xl border border-stone-800 overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-10">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#fff" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Radial Glow Effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Connection Lines SVG */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
        {renderConnections()}
      </svg>

      {/* Legend */}
      <div className="absolute top-4 left-4 bg-stone-900/90 backdrop-blur-sm rounded-lg p-3 border border-stone-700 z-20">
        <h4 className="text-xs font-bold text-stone-400 uppercase mb-2">Skill Branches</h4>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-red-400">Combat</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span className="text-orange-400">Craft</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-blue-400">Wisdom</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-green-400">Survival</span>
          </div>
        </div>
      </div>

      {/* Skill Nodes */}
      {SKILL_NODES.map(node => {
        const completion = getSkillCompletion(node.id);
        const colors = CATEGORY_COLORS[node.category];
        const isHovered = hoveredSkill === node.id;
        const progressPercent = (completion.completed / completion.total) * 100;
        
        return (
          <motion.div
            key={node.id}
            className="absolute z-10"
            style={{ 
              left: `${node.x}%`, 
              top: `${node.y}%`,
              transform: "translate(-50%, -50%)"
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: node.tier * 0.1, type: "spring", stiffness: 200 }}
          >
            <motion.button
              className={`relative group cursor-pointer`}
              onMouseEnter={() => setHoveredSkill(node.id)}
              onMouseLeave={() => setHoveredSkill(null)}
              onClick={() => setSelectedSkill(node)}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.95 }}
              data-testid={`skill-node-${node.id}`}
            >
              {/* Outer Ring - Progress */}
              <svg className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)]" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#374151"
                  strokeWidth="4"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke={completion.isComplete ? "#10b981" : "#f59e0b"}
                  strokeWidth="4"
                  strokeDasharray={`${progressPercent * 2.83} 283`}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                  className="transition-all duration-500"
                />
              </svg>

              {/* Node Circle */}
              <div 
                className={`
                  relative w-16 h-16 rounded-full 
                  bg-gradient-to-br ${colors.bg}
                  border-2 ${colors.border}
                  flex items-center justify-center
                  transition-all duration-300
                  ${isHovered ? `shadow-lg ${colors.glow}` : ""}
                  ${completion.isComplete ? "ring-2 ring-green-400 ring-offset-2 ring-offset-stone-900" : ""}
                `}
              >
                <div className={colors.text}>
                  {node.icon}
                </div>
                
                {/* Completion Badge */}
                {completion.isComplete && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-stone-900">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                )}
                
                {/* Progress Badge */}
                {!completion.isComplete && completion.completed > 0 && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center border-2 border-stone-900 text-[10px] font-bold text-stone-900">
                    {completion.completed}
                  </div>
                )}
              </div>

              {/* Label */}
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className={`text-xs font-medium ${isHovered ? "text-white" : "text-stone-400"} transition-colors`}>
                  {node.shortName}
                </span>
              </div>

              {/* Hover Tooltip */}
              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.9 }}
                    className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-30"
                  >
                    <div className="bg-stone-800 border border-stone-600 rounded-lg p-3 shadow-xl min-w-[180px]">
                      <h4 className="font-bold text-white text-sm mb-1">{node.name}</h4>
                      <div className="flex items-center gap-2 text-xs text-stone-400 mb-2">
                        <Star className="w-3 h-3 text-amber-500" />
                        <span>Tier {node.tier} • {node.category}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-stone-400">Progress:</span>
                        <span className={completion.isComplete ? "text-green-400" : "text-amber-400"}>
                          {completion.completed}/{completion.total}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 bg-stone-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${completion.isComplete ? "bg-green-500" : "bg-amber-500"} transition-all`}
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <p className="text-xs text-amber-400 mt-2">Click to view details</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </motion.div>
        );
      })}

      {/* Selected Skill Modal */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedSkill(null)}
            data-testid="skill-modal-overlay"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-stone-900 border border-stone-700 rounded-xl p-6 max-w-md w-full shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              {(() => {
                const completion = getSkillCompletion(selectedSkill.id);
                const colors = CATEGORY_COLORS[selectedSkill.category];
                const progressPercent = (completion.completed / completion.total) * 100;
                
                return (
                  <>
                    <div className="flex items-center gap-4 mb-4">
                      <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${colors.bg} border-2 ${colors.border} flex items-center justify-center ${colors.text}`}>
                        {selectedSkill.icon}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{selectedSkill.name}</h3>
                        <p className="text-sm text-stone-400 capitalize">Tier {selectedSkill.tier} • {selectedSkill.category}</p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-stone-400">Progress</span>
                        <span className={completion.isComplete ? "text-green-400" : "text-amber-400"}>
                          {completion.completed}/{completion.total} requirements
                        </span>
                      </div>
                      <div className="h-3 bg-stone-700 rounded-full overflow-hidden">
                        <motion.div 
                          className={`h-full ${completion.isComplete ? "bg-green-500" : "bg-amber-500"}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPercent}%` }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                    </div>

                    {selectedSkill.connections.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm text-stone-400 mb-2">Unlocks:</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedSkill.connections.map(connId => {
                            const connNode = getNodeById(connId);
                            if (!connNode) return null;
                            return (
                              <span key={connId} className="text-xs bg-stone-800 text-stone-300 px-2 py-1 rounded">
                                {connNode.shortName}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button
                        className="flex-1 bg-amber-600 hover:bg-amber-500 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                        onClick={() => navigate(selectedSkill.link)}
                        data-testid="button-start-skill"
                      >
                        {completion.completed > 0 ? "Continue" : "Start"} Trail
                      </button>
                      <button
                        className="px-4 py-2 bg-stone-700 hover:bg-stone-600 text-stone-300 rounded-lg transition-colors"
                        onClick={() => setSelectedSkill(null)}
                        data-testid="button-close-skill-modal"
                      >
                        Close
                      </button>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions */}
      {!user && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-amber-900/30 text-amber-500 px-4 py-2 rounded-full border border-amber-900/50 text-sm flex items-center gap-2 z-20">
          <Lock className="w-4 h-4" />
          <span>Login to track your progress</span>
        </div>
      )}
    </div>
  );
}
