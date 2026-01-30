import { useState, useCallback, useMemo, useEffect } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  Node,
  Edge,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  Position,
  Handle,
  NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, Circle, Star, Share2, ChevronRight, Sparkles, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  skills,
  requirements,
  CATEGORY_COLORS,
  getRequirementsForSkill,
  getSkillsForRequirement,
  isSharedRequirement,
  computeSkillProgress,
  SkillConfig,
  RequirementConfig,
} from "@/data/skillWebConfig";

const STORAGE_KEY = "fcf-skill-web-progress";

function loadProgress(): string[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveProgress(ids: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

// Central "Start" node
const StartNode = ({ data }: NodeProps) => {
  return (
    <div className="relative" data-testid="start-node">
      <div 
        className="absolute -inset-8 rounded-full animate-pulse"
        style={{ 
          background: "radial-gradient(circle, rgba(251,191,36,0.4) 0%, transparent 70%)",
          filter: "blur(12px)"
        }}
      />
      <div
        className="relative flex items-center justify-center rounded-full border-4 border-yellow-400"
        style={{
          width: 80,
          height: 80,
          backgroundColor: "#1c1917",
          boxShadow: "0 0 40px rgba(251,191,36,0.6), 0 0 80px rgba(251,191,36,0.3)",
        }}
      >
        <span className="text-yellow-400 font-bold text-sm text-center leading-tight">
          START<br/>HERE
        </span>
      </div>
      <Handle type="source" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="source" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
    </div>
  );
};

// Skill nodes on outer ring
const SkillNode = ({ data }: NodeProps) => {
  const { skill, progress, isEarned, onClick } = data as {
    skill: SkillConfig;
    progress: { current: number; target: number };
    isEarned: boolean;
    onClick: () => void;
  };
  
  const colors = CATEGORY_COLORS[skill.category];
  const progressPercent = Math.min(100, (progress.current / progress.target) * 100);
  
  return (
    <div
      className="relative cursor-pointer transition-all duration-300 hover:scale-110"
      onClick={onClick}
      data-testid={`skill-node-${skill.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="target" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="target" position={Position.Right} className="opacity-0" />
      
      {isEarned && (
        <div 
          className="absolute -inset-4 rounded-full animate-pulse"
          style={{ 
            background: `radial-gradient(circle, ${colors.glow} 0%, transparent 70%)`,
            filter: "blur(8px)"
          }}
        />
      )}
      
      <div
        className="relative flex flex-col items-center justify-center rounded-full border-3 transition-all"
        style={{
          width: 70,
          height: 70,
          backgroundColor: isEarned ? colors.primary : "#1c1917",
          borderColor: colors.primary,
          borderWidth: 3,
          boxShadow: isEarned 
            ? `0 0 25px ${colors.glow}, 0 0 50px ${colors.glow}` 
            : `0 0 12px ${colors.glow}`,
        }}
      >
        {isEarned && (
          <Star className="absolute -top-2 -right-0 w-5 h-5 text-yellow-400 fill-yellow-400 drop-shadow-lg" />
        )}
        
        <span 
          className="text-[10px] font-bold text-center px-1 leading-tight"
          style={{ color: isEarned ? "#fff" : colors.primary }}
        >
          {skill.shortName}
        </span>
        <span 
          className="text-[9px] mt-0.5"
          style={{ color: isEarned ? "rgba(255,255,255,0.8)" : "#a8a29e" }}
        >
          {progress.current}/{progress.target}
        </span>
        
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle
            cx="35"
            cy="35"
            r="30"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="3"
          />
          <circle
            cx="35"
            cy="35"
            r="30"
            fill="none"
            stroke={colors.primary}
            strokeWidth="3"
            strokeDasharray={`${progressPercent * 1.88} 188`}
            className="transition-all duration-500"
          />
        </svg>
      </div>
    </div>
  );
};

// Requirement nodes
const RequirementNode = ({ data }: NodeProps) => {
  const { requirement, isCompleted, isShared, onClick, linkedSkills } = data as {
    requirement: RequirementConfig;
    isCompleted: boolean;
    isShared: boolean;
    onClick: () => void;
    linkedSkills: SkillConfig[];
  };
  
  const primarySkill = linkedSkills[0];
  const colors = primarySkill ? CATEGORY_COLORS[primarySkill.category] : CATEGORY_COLORS.knowledge;
  
  return (
    <div
      className="relative cursor-pointer transition-all duration-300 hover:scale-125"
      onClick={onClick}
      data-testid={`req-node-${requirement.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
      
      {isCompleted && (
        <div 
          className="absolute -inset-2 rounded-full"
          style={{ 
            background: `radial-gradient(circle, ${isShared ? "rgba(251,191,36,0.5)" : colors.glow} 0%, transparent 70%)`,
            filter: "blur(4px)"
          }}
        />
      )}
      
      <div
        className="relative flex items-center justify-center rounded-full border-2 transition-all"
        style={{
          width: isShared ? 28 : 22,
          height: isShared ? 28 : 22,
          backgroundColor: isCompleted ? (isShared ? "#fbbf24" : colors.primary) : "#292524",
          borderColor: isShared ? "#fbbf24" : (isCompleted ? colors.primary : "#57534e"),
          boxShadow: isCompleted ? `0 0 10px ${isShared ? "rgba(251,191,36,0.6)" : colors.glow}` : "none",
        }}
      >
        {isShared ? (
          <Share2 className="w-3 h-3" style={{ color: isCompleted ? "#1c1917" : "#a8a29e" }} />
        ) : isCompleted ? (
          <CheckCircle2 className="w-3 h-3 text-white" />
        ) : (
          <Circle className="w-2 h-2" style={{ color: "#57534e" }} />
        )}
      </div>
    </div>
  );
};

const nodeTypes = {
  start: StartNode,
  skill: SkillNode,
  requirement: RequirementNode,
};

// Get 16 starter requirements (one entry point per skill or first available requirements)
function getStarterRequirements(): RequirementConfig[] {
  const starters: RequirementConfig[] = [];
  const usedIds = new Set<string>();
  
  // For each skill, pick first requirement as starter
  skills.forEach(skill => {
    const reqs = getRequirementsForSkill(skill.id);
    if (reqs.length > 0) {
      const firstReq = reqs[0];
      if (!usedIds.has(firstReq.id)) {
        starters.push(firstReq);
        usedIds.add(firstReq.id);
      }
    }
  });
  
  // If we don't have 16, add more requirements
  if (starters.length < 16) {
    for (const req of requirements) {
      if (!usedIds.has(req.id)) {
        starters.push(req);
        usedIds.add(req.id);
        if (starters.length >= 16) break;
      }
    }
  }
  
  return starters.slice(0, 16);
}

function generateLayout(
  completedIds: string[], 
  onSkillClick: (s: SkillConfig) => void, 
  onReqClick: (r: RequirementConfig) => void
) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  
  const centerX = 400;
  const centerY = 400;
  const starterRadius = 120;
  const midRadius = 220;
  const skillRadius = 340;
  
  // Sort skills by category for consistent positioning
  const categoryOrder = ["combat", "outdoor", "craft", "trade", "knowledge", "service"];
  const sortedSkills = [...skills].sort((a, b) => 
    categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category)
  );
  
  // Build skill angle map for positioning requirements near their skills
  const skillAngles: Record<string, number> = {};
  sortedSkills.forEach((skill, i) => {
    skillAngles[skill.id] = (i / sortedSkills.length) * 2 * Math.PI - Math.PI / 2;
  });
  
  // Add center START node
  nodes.push({
    id: "start",
    type: "start",
    position: { x: centerX - 40, y: centerY - 40 },
    data: {},
  });
  
  // Get starter requirements
  const starterReqs = getStarterRequirements();
  
  // Position starter requirements in inner ring connected to center
  starterReqs.forEach((req, i) => {
    const angle = (i / starterReqs.length) * 2 * Math.PI - Math.PI / 2;
    const x = centerX + Math.cos(angle) * starterRadius;
    const y = centerY + Math.sin(angle) * starterRadius;
    
    const isCompleted = completedIds.includes(req.id);
    const linkedSkills = getSkillsForRequirement(req.id);
    const isShared = isSharedRequirement(req.id);
    
    nodes.push({
      id: `req-${req.id}`,
      type: "requirement",
      position: { x: x - 14, y: y - 14 },
      data: {
        requirement: req,
        isCompleted,
        isShared,
        onClick: () => onReqClick(req),
        linkedSkills,
      },
    });
    
    // Edge from center to starter requirement
    edges.push({
      id: `edge-start-${req.id}`,
      source: "start",
      target: `req-${req.id}`,
      style: {
        stroke: isCompleted ? "#fbbf24" : "rgba(251,191,36,0.3)",
        strokeWidth: isCompleted ? 2 : 1,
      },
      animated: isCompleted,
    });
  });
  
  // Add remaining requirements in middle ring - position near linked skills
  const remainingReqs = requirements.filter(r => !starterReqs.some(s => s.id === r.id));
  
  remainingReqs.forEach((req, i) => {
    const linkedSkills = getSkillsForRequirement(req.id);
    if (linkedSkills.length === 0) return;
    
    // Position requirement near the average angle of its linked skills
    let avgAngle = 0;
    linkedSkills.forEach(skill => {
      avgAngle += skillAngles[skill.id] || 0;
    });
    avgAngle /= linkedSkills.length;
    
    // Add small offset to prevent overlapping
    const angleOffset = (i % 5 - 2) * 0.12;
    const radiusVariation = midRadius + (i % 3) * 25;
    const x = centerX + Math.cos(avgAngle + angleOffset) * radiusVariation;
    const y = centerY + Math.sin(avgAngle + angleOffset) * radiusVariation;
    
    const isCompleted = completedIds.includes(req.id);
    const isShared = isSharedRequirement(req.id);
    
    nodes.push({
      id: `req-${req.id}`,
      type: "requirement",
      position: { x: x - 11, y: y - 11 },
      data: {
        requirement: req,
        isCompleted,
        isShared,
        onClick: () => onReqClick(req),
        linkedSkills,
      },
    });
  });
  
  // Position skills on outer ring
  sortedSkills.forEach((skill, i) => {
    const angle = (i / sortedSkills.length) * 2 * Math.PI - Math.PI / 2;
    const x = centerX + Math.cos(angle) * skillRadius;
    const y = centerY + Math.sin(angle) * skillRadius;
    const progress = computeSkillProgress(skill.id, completedIds);
    
    nodes.push({
      id: `skill-${skill.id}`,
      type: "skill",
      position: { x: x - 35, y: y - 35 },
      data: {
        skill,
        progress,
        isEarned: progress.isEarned,
        onClick: () => onSkillClick(skill),
      },
    });
    
    // Connect requirements to their skills
    const skillReqs = getRequirementsForSkill(skill.id);
    skillReqs.forEach(req => {
      const isCompleted = completedIds.includes(req.id);
      const colors = CATEGORY_COLORS[skill.category];
      edges.push({
        id: `edge-${req.id}-${skill.id}`,
        source: `req-${req.id}`,
        target: `skill-${skill.id}`,
        style: {
          stroke: isCompleted ? colors.primary : `${colors.primary}40`,
          strokeWidth: isCompleted ? 2 : 1,
        },
        animated: isCompleted,
      });
    });
  });
  
  return { nodes, edges };
}

// Pre-calculated star positions to prevent re-render jitter
const STAR_POSITIONS = Array.from({ length: 80 }).map((_, i) => ({
  width: ((i * 7) % 20) / 10 + 0.5,
  height: ((i * 11) % 20) / 10 + 0.5,
  left: ((i * 37) % 100),
  top: ((i * 53) % 100),
  opacity: ((i * 13) % 40) / 100 + 0.15,
  duration: ((i * 17) % 30) / 10 + 2,
  delay: ((i * 23) % 20) / 10,
}));

function SkillConstellationInner() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<SkillConfig | null>(null);
  const [selectedReq, setSelectedReq] = useState<RequirementConfig | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { fitView } = useReactFlow();
  
  useEffect(() => {
    setCompletedIds(loadProgress());
  }, []);
  
  // Refit view when fullscreen changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({ padding: 0.1, duration: 300 });
    }, 100);
    return () => clearTimeout(timer);
  }, [isFullscreen, fitView]);
  
  const toggleRequirement = useCallback((reqId: string) => {
    setCompletedIds(prev => {
      const newIds = prev.includes(reqId)
        ? prev.filter(id => id !== reqId)
        : [...prev, reqId];
      saveProgress(newIds);
      
      if (!prev.includes(reqId)) {
        const linkedSkills = getSkillsForRequirement(reqId);
        if (linkedSkills.length > 1) {
          toast.success(`Requirement completed! Credits ${linkedSkills.length} skills.`, {
            icon: <Share2 className="w-4 h-4 text-yellow-400" />,
          });
        } else {
          toast.success("Requirement completed!");
        }
        
        linkedSkills.forEach(skill => {
          const newProgress = computeSkillProgress(skill.id, newIds);
          if (newProgress.isEarned) {
            const prevProgress = computeSkillProgress(skill.id, prev);
            if (!prevProgress.isEarned) {
              setTimeout(() => {
                toast.success(`${skill.name} Earned!`, {
                  icon: <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />,
                  duration: 5000,
                });
              }, 500);
            }
          }
        });
      }
      
      return newIds;
    });
  }, []);
  
  const { nodes, edges } = useMemo(() => 
    generateLayout(completedIds, setSelectedSkill, setSelectedReq),
    [completedIds]
  );
  
  const [flowNodes, setNodes, onNodesChange] = useNodesState(nodes);
  const [flowEdges, setEdges, onEdgesChange] = useEdgesState(edges);
  
  useEffect(() => {
    setNodes(nodes);
    setEdges(edges);
  }, [nodes, edges, setNodes, setEdges]);
  
  const earnedCount = useMemo(() => 
    skills.filter(s => computeSkillProgress(s.id, completedIds).isEarned).length,
    [completedIds]
  );
  
  const totalPoints = useMemo(() => 
    completedIds.reduce((sum, id) => {
      const req = requirements.find(r => r.id === id);
      return sum + (req?.points || 0);
    }, 0),
    [completedIds]
  );

  const containerClasses = isFullscreen 
    ? "fixed inset-0 z-50" 
    : "relative w-full h-[calc(100vh-80px)] min-h-[500px] rounded-xl overflow-hidden";
  
  return (
    <div className={containerClasses}>
      {/* Background - pointer-events-none so ReactFlow can receive gestures */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, #1a1625 0%, #0f0d13 50%, #080608 100%)",
        }}
      />
      
      {/* Stars */}
      <div className="absolute inset-0 opacity-25 pointer-events-none">
        {STAR_POSITIONS.map((star, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: star.width,
              height: star.height,
              left: `${star.left}%`,
              top: `${star.top}%`,
              opacity: star.opacity,
              animation: `twinkle ${star.duration}s ease-in-out infinite`,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
      </div>
      
      {/* Stats Panel */}
      <div className="absolute top-3 left-3 z-20">
        <div className="bg-stone-900/95 backdrop-blur rounded-lg px-3 py-2 border border-stone-700/50 shadow-xl">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            <div>
              <p className="text-xs font-medium text-white">{earnedCount}/16 Skills</p>
              <p className="text-[10px] text-stone-400">{totalPoints} pts</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Fullscreen / Exit Button */}
      <div className="absolute top-3 right-3 z-20">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="bg-stone-900/95 border-stone-700/50 text-white hover:bg-stone-800 shadow-xl"
          data-testid="fullscreen-toggle"
        >
          {isFullscreen ? (
            <>
              <X className="w-4 h-4 mr-1" />
              Exit
            </>
          ) : (
            <>
              <Maximize2 className="w-4 h-4 mr-1" />
              Expand
            </>
          )}
        </Button>
      </div>
      
      {/* Tap hint for mobile (only show when not fullscreen) */}
      {!isFullscreen && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <p className="text-[10px] text-stone-500 bg-stone-900/80 px-2 py-1 rounded">
            Tap to expand • Pinch to zoom
          </p>
        </div>
      )}
      
      {/* React Flow Canvas */}
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={3}
        defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
        proOptions={{ hideAttribution: true }}
        panOnScroll
        zoomOnPinch
        className="touch-pan-x touch-pan-y"
        data-testid="skill-constellation"
      >
        <Background color="#ffffff08" gap={40} />
        {isFullscreen && (
          <Controls 
            className="bg-stone-900/90 border-stone-700 rounded-lg" 
            showInteractive={false}
          />
        )}
      </ReactFlow>
      
      {/* Skill Panel */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute top-0 right-0 h-full w-full sm:w-[360px] bg-stone-900/98 backdrop-blur-lg border-l border-stone-700 z-30 overflow-y-auto"
            data-testid="skill-panel"
          >
            <div className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-white">{selectedSkill.name}</h2>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setSelectedSkill(null)}
                  data-testid="close-skill-panel"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              {(() => {
                const progress = computeSkillProgress(selectedSkill.id, completedIds);
                const colors = CATEGORY_COLORS[selectedSkill.category];
                const linkedReqs = getRequirementsForSkill(selectedSkill.id);
                
                return (
                  <>
                    <div className="text-center mb-6">
                      <div
                        className="w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center border-4 relative"
                        style={{
                          backgroundColor: progress.isEarned ? colors.primary : "#1c1917",
                          borderColor: colors.primary,
                          boxShadow: progress.isEarned ? `0 0 30px ${colors.glow}` : `0 0 15px ${colors.glow}`,
                        }}
                      >
                        {progress.isEarned ? (
                          <Star className="w-8 h-8 text-white fill-white" />
                        ) : (
                          <span className="text-xl font-bold" style={{ color: colors.primary }}>
                            {progress.current}
                          </span>
                        )}
                      </div>
                      
                      <Badge style={{ backgroundColor: colors.bg, color: colors.primary }} className="capitalize">
                        {selectedSkill.category}
                      </Badge>
                      
                      <p className="text-stone-400 text-xs mt-3">{selectedSkill.description}</p>
                      
                      <div className="mt-4">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-stone-400">Progress</span>
                          <span className="font-medium" style={{ color: progress.isEarned ? colors.primary : "white" }}>
                            {progress.current} / {progress.target}
                          </span>
                        </div>
                        <div className="h-2 bg-stone-800 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ backgroundColor: colors.primary }}
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, (progress.current / progress.target) * 100)}%` }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                        {progress.isEarned && (
                          <p className="text-center mt-2 text-xs font-medium" style={{ color: colors.primary }}>
                            <Star className="inline w-3 h-3 mr-1 fill-current" />
                            Skill Earned!
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-white text-sm mb-3 flex items-center gap-2">
                      Requirements
                      <Badge variant="outline" className="text-xs">{linkedReqs.length}</Badge>
                    </h3>
                    
                    <div className="space-y-2">
                      {linkedReqs.map(req => {
                        const isCompleted = completedIds.includes(req.id);
                        const shared = isSharedRequirement(req.id);
                        const otherSkills = shared ? getSkillsForRequirement(req.id).filter(s => s.id !== selectedSkill.id) : [];
                        
                        return (
                          <div
                            key={req.id}
                            className={`p-3 rounded-lg border cursor-pointer transition-all active:scale-[0.98] ${
                              isCompleted
                                ? shared ? "bg-yellow-900/20 border-yellow-600/50" : "bg-green-900/20 border-green-600/50"
                                : "bg-stone-800/50 border-stone-700"
                            }`}
                            onClick={() => toggleRequirement(req.id)}
                            data-testid={`panel-req-${req.id}`}
                          >
                            <div className="flex items-start gap-2">
                              <div className="mt-0.5 flex-shrink-0">
                                {isCompleted ? (
                                  <CheckCircle2 className={`w-4 h-4 ${shared ? "text-yellow-400" : "text-green-400"}`} />
                                ) : (
                                  <Circle className="w-4 h-4 text-stone-500" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1 flex-wrap">
                                  <span className={`text-sm font-medium ${isCompleted ? (shared ? "text-yellow-200" : "text-green-200") : "text-white"}`}>
                                    {req.title}
                                  </span>
                                  {shared && (
                                    <Share2 className="w-3 h-3 text-yellow-400" />
                                  )}
                                </div>
                                {shared && otherSkills.length > 0 && (
                                  <p className="text-[10px] text-yellow-600/80 mt-0.5">
                                    +{otherSkills.map(s => s.shortName).join(", ")}
                                  </p>
                                )}
                              </div>
                              <Badge variant="outline" className="text-[10px] flex-shrink-0">
                                {req.points}pt
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Requirement Panel */}
      <AnimatePresence>
        {selectedReq && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute bottom-0 left-0 right-0 bg-stone-900/98 backdrop-blur-lg border-t border-stone-700 z-30 rounded-t-xl max-h-[60vh] overflow-y-auto"
            data-testid="req-panel"
          >
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {completedIds.includes(selectedReq.id) ? (
                    <CheckCircle2 className={`w-6 h-6 ${isSharedRequirement(selectedReq.id) ? "text-yellow-400" : "text-green-400"}`} />
                  ) : (
                    <Circle className="w-6 h-6 text-stone-500" />
                  )}
                  <div>
                    <h2 className="text-base font-bold text-white">{selectedReq.title}</h2>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Badge variant="outline" className="text-[10px]">{selectedReq.points} pts</Badge>
                      {isSharedRequirement(selectedReq.id) && (
                        <Badge variant="outline" className="text-[10px] border-yellow-600 text-yellow-400">
                          <Share2 className="w-2 h-2 mr-0.5" />
                          Shared
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setSelectedReq(null)}
                  data-testid="close-req-panel"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="mb-4">
                <h3 className="text-xs font-medium text-stone-300 mb-2">Credits these skills:</h3>
                <div className="flex flex-wrap gap-1.5">
                  {getSkillsForRequirement(selectedReq.id).map(skill => {
                    const colors = CATEGORY_COLORS[skill.category];
                    const progress = computeSkillProgress(skill.id, completedIds);
                    return (
                      <div
                        key={skill.id}
                        className="flex items-center gap-1 px-2 py-1 rounded-md border cursor-pointer active:scale-95 transition-all"
                        style={{ 
                          backgroundColor: colors.bg, 
                          borderColor: colors.primary,
                        }}
                        onClick={() => {
                          setSelectedReq(null);
                          setSelectedSkill(skill);
                        }}
                      >
                        {progress.isEarned && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
                        <span style={{ color: colors.primary }} className="text-xs font-medium">{skill.shortName}</span>
                        <ChevronRight className="w-3 h-3 text-stone-500" />
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <Button
                className="w-full"
                size="default"
                variant={completedIds.includes(selectedReq.id) ? "destructive" : "default"}
                onClick={() => toggleRequirement(selectedReq.id)}
                data-testid="toggle-req-btn"
              >
                {completedIds.includes(selectedReq.id) ? (
                  <>
                    <X className="w-4 h-4 mr-2" />
                    Mark Incomplete
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Mark Complete
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}

// Export wrapper with ReactFlowProvider
export function SkillConstellation() {
  return (
    <ReactFlowProvider>
      <SkillConstellationInner />
    </ReactFlowProvider>
  );
}
