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
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, Star, Share2, ChevronRight, Sparkles, Maximize2, Lock, Unlock } from "lucide-react";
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

// Check if a requirement is available (all prerequisites completed or is a starter)
function isRequirementAvailable(reqId: string, completedIds: string[], starterReqIds: Set<string>): boolean {
  if (starterReqIds.has(reqId)) return true;
  if (completedIds.includes(reqId)) return true;
  
  // A requirement is available if at least one skill it links to has some progress
  const linkedSkills = getSkillsForRequirement(reqId);
  for (const skill of linkedSkills) {
    const skillReqs = getRequirementsForSkill(skill.id);
    const completedForSkill = skillReqs.filter(r => completedIds.includes(r.id));
    if (completedForSkill.length > 0) return true;
  }
  return false;
}

// Central "Start" node - golden glowing hub
const StartNode = ({ data }: NodeProps) => {
  return (
    <div className="relative" data-testid="start-node">
      <Handle type="source" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="source" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
      
      <div 
        className="absolute -inset-6 rounded-full"
        style={{ 
          background: "radial-gradient(circle, rgba(251,191,36,0.5) 0%, rgba(251,191,36,0.2) 40%, transparent 70%)",
          filter: "blur(8px)",
          animation: "pulse 2s ease-in-out infinite",
        }}
      />
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{
          width: 90,
          height: 90,
          background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%)",
          boxShadow: "0 0 30px rgba(251,191,36,0.6), 0 0 60px rgba(251,191,36,0.3), inset 0 2px 10px rgba(255,255,255,0.3)",
          border: "3px solid #fef3c7",
        }}
      >
        <div className="text-center">
          <Star className="w-6 h-6 text-white fill-white mx-auto mb-1" />
          <span className="text-white font-bold text-xs tracking-wide">
            START
          </span>
        </div>
      </div>
    </div>
  );
};

// Skill nodes on outer ring - polished badges
const SkillNode = ({ data }: NodeProps) => {
  const { skill, progress, isEarned, onClick, isNextUp } = data as {
    skill: SkillConfig;
    progress: { current: number; target: number };
    isEarned: boolean;
    onClick: () => void;
    isNextUp: boolean;
  };
  
  const colors = CATEGORY_COLORS[skill.category];
  const progressPercent = Math.min(100, (progress.current / progress.target) * 100);
  
  return (
    <div
      className="relative cursor-pointer transition-all duration-300 hover:scale-105"
      onClick={onClick}
      data-testid={`skill-node-${skill.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="target" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="target" position={Position.Right} className="opacity-0" />
      
      {isEarned && (
        <div 
          className="absolute -inset-3 rounded-xl"
          style={{ 
            background: `radial-gradient(circle, ${colors.glow} 0%, transparent 70%)`,
            filter: "blur(6px)",
            animation: "pulse 2s ease-in-out infinite",
          }}
        />
      )}
      
      <div
        className="relative flex flex-col items-center justify-center rounded-xl transition-all overflow-hidden"
        style={{
          width: 80,
          height: 80,
          background: isEarned 
            ? `linear-gradient(135deg, ${colors.primary} 0%, ${colors.bg} 100%)`
            : "linear-gradient(135deg, #292524 0%, #1c1917 100%)",
          border: `3px solid ${isEarned ? colors.primary : "#44403c"}`,
          boxShadow: isEarned 
            ? `0 0 20px ${colors.glow}, inset 0 1px 0 rgba(255,255,255,0.2)` 
            : "0 4px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}
      >
        {isEarned && (
          <Star className="absolute top-1 right-1 w-4 h-4 text-yellow-400 fill-yellow-400 drop-shadow" />
        )}
        
        <span 
          className="text-[11px] font-bold text-center px-1 leading-tight"
          style={{ color: isEarned ? "#fff" : colors.primary }}
        >
          {skill.shortName}
        </span>
        
        {/* Progress bar at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-black/30">
          <div 
            className="h-full transition-all duration-500"
            style={{ 
              width: `${progressPercent}%`,
              background: isEarned 
                ? "linear-gradient(90deg, #fbbf24, #f59e0b)"
                : `linear-gradient(90deg, ${colors.primary}, ${colors.glow})`,
            }}
          />
        </div>
        
        <span 
          className="text-[10px] mt-1 font-medium"
          style={{ color: isEarned ? "rgba(255,255,255,0.9)" : "#a8a29e" }}
        >
          {progress.current}/{progress.target}
        </span>
      </div>
    </div>
  );
};

// Requirement nodes - clean circles with pipe connections
const RequirementNode = ({ data }: NodeProps) => {
  const { requirement, isCompleted, isShared, onClick, linkedSkills, isAvailable, isNextUp } = data as {
    requirement: RequirementConfig;
    isCompleted: boolean;
    isShared: boolean;
    onClick: () => void;
    linkedSkills: SkillConfig[];
    isAvailable: boolean;
    isNextUp: boolean;
  };
  
  const primarySkill = linkedSkills[0];
  const colors = primarySkill ? CATEGORY_COLORS[primarySkill.category] : CATEGORY_COLORS.knowledge;
  
  const nodeSize = isShared ? 36 : 30;
  
  return (
    <div
      className={`relative cursor-pointer transition-all duration-300 ${isAvailable ? "hover:scale-110" : "opacity-50"}`}
      onClick={isAvailable ? onClick : undefined}
      data-testid={`req-node-${requirement.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
      
      {/* Next up glow */}
      {isNextUp && !isCompleted && (
        <div 
          className="absolute rounded-full"
          style={{ 
            inset: -8,
            background: "radial-gradient(circle, rgba(251,191,36,0.6) 0%, transparent 70%)",
            filter: "blur(6px)",
            animation: "pulse 1.5s ease-in-out infinite",
          }}
        />
      )}
      
      {/* Completed glow */}
      {isCompleted && (
        <div 
          className="absolute rounded-full"
          style={{ 
            inset: -4,
            background: `radial-gradient(circle, ${isShared ? "rgba(251,191,36,0.5)" : colors.glow} 0%, transparent 70%)`,
            filter: "blur(4px)",
          }}
        />
      )}
      
      <div
        className="relative flex items-center justify-center rounded-full transition-all"
        style={{
          width: nodeSize,
          height: nodeSize,
          background: isCompleted 
            ? isShared 
              ? "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)"
              : `linear-gradient(135deg, ${colors.primary} 0%, ${colors.bg} 100%)`
            : isAvailable
              ? "linear-gradient(135deg, #44403c 0%, #292524 100%)"
              : "linear-gradient(135deg, #1c1917 0%, #0c0a09 100%)",
          border: `2px solid ${
            isCompleted 
              ? isShared ? "#fbbf24" : colors.primary 
              : isNextUp 
                ? "#fbbf24"
                : isAvailable ? "#57534e" : "#292524"
          }`,
          boxShadow: isCompleted 
            ? `0 0 12px ${isShared ? "rgba(251,191,36,0.5)" : colors.glow}, inset 0 1px 0 rgba(255,255,255,0.3)`
            : isNextUp
              ? "0 0 15px rgba(251,191,36,0.4)"
              : "0 2px 8px rgba(0,0,0,0.3)",
        }}
      >
        {isCompleted ? (
          <CheckCircle2 className="w-4 h-4 text-white" />
        ) : isAvailable ? (
          isShared ? (
            <Share2 className="w-3 h-3 text-stone-400" />
          ) : (
            <div className="w-2 h-2 rounded-full bg-stone-500" />
          )
        ) : (
          <Lock className="w-3 h-3 text-stone-600" />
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

// Custom edge style for thick golden pipes
const pipeEdgeStyle = (isCompleted: boolean, isNextPath: boolean, color: string) => ({
  stroke: isCompleted 
    ? "#fbbf24" 
    : isNextPath 
      ? "rgba(251,191,36,0.5)" 
      : `${color}40`,
  strokeWidth: isCompleted ? 6 : isNextPath ? 4 : 3,
  strokeLinecap: "round" as const,
  filter: isCompleted ? "drop-shadow(0 0 4px rgba(251,191,36,0.5))" : "none",
});

// Get starter requirements (entry points from center)
function getStarterRequirements(): RequirementConfig[] {
  const starters: RequirementConfig[] = [];
  const usedIds = new Set<string>();
  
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
  
  return starters.slice(0, 16);
}

function generateLayout(
  completedIds: string[], 
  onSkillClick: (s: SkillConfig) => void, 
  onReqClick: (r: RequirementConfig) => void
) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  
  const centerX = 450;
  const centerY = 450;
  const starterRadius = 140;
  const midRadius = 260;
  const skillRadius = 380;
  
  const starterReqs = getStarterRequirements();
  const starterReqIds = new Set(starterReqs.map(r => r.id));
  
  // Sort skills by category for even distribution
  const categoryOrder = ["combat", "outdoor", "craft", "trade", "knowledge", "service"];
  const sortedSkills = [...skills].sort((a, b) => 
    categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category)
  );
  
  // Calculate which requirements are "next up" (available but not completed)
  const nextUpReqIds = new Set<string>();
  requirements.forEach(req => {
    if (!completedIds.includes(req.id) && isRequirementAvailable(req.id, completedIds, starterReqIds)) {
      // Check if any linked skill has at least one completed req
      const linkedSkills = getSkillsForRequirement(req.id);
      for (const skill of linkedSkills) {
        const skillReqs = getRequirementsForSkill(skill.id);
        const hasCompletedInSkill = skillReqs.some(r => completedIds.includes(r.id));
        if (hasCompletedInSkill || starterReqIds.has(req.id)) {
          nextUpReqIds.add(req.id);
          break;
        }
      }
    }
  });
  
  // Build skill angle map
  const skillAngles: Record<string, number> = {};
  sortedSkills.forEach((skill, i) => {
    skillAngles[skill.id] = (i / sortedSkills.length) * 2 * Math.PI - Math.PI / 2;
  });
  
  // Add center START node
  nodes.push({
    id: "start",
    type: "start",
    position: { x: centerX - 45, y: centerY - 45 },
    data: {},
  });
  
  // Position starter requirements evenly around center
  starterReqs.forEach((req, i) => {
    const angle = (i / starterReqs.length) * 2 * Math.PI - Math.PI / 2;
    const x = centerX + Math.cos(angle) * starterRadius;
    const y = centerY + Math.sin(angle) * starterRadius;
    
    const isCompleted = completedIds.includes(req.id);
    const linkedSkills = getSkillsForRequirement(req.id);
    const isShared = isSharedRequirement(req.id);
    const isNextUp = nextUpReqIds.has(req.id);
    
    nodes.push({
      id: `req-${req.id}`,
      type: "requirement",
      position: { x: x - 15, y: y - 15 },
      data: {
        requirement: req,
        isCompleted,
        isShared,
        onClick: () => onReqClick(req),
        linkedSkills,
        isAvailable: true,
        isNextUp: isNextUp && !isCompleted,
      },
    });
    
    // Pipe edge from center to starter
    edges.push({
      id: `edge-start-${req.id}`,
      source: "start",
      target: `req-${req.id}`,
      style: pipeEdgeStyle(isCompleted, isNextUp && !isCompleted, "#fbbf24"),
      type: "default",
    });
  });
  
  // Position remaining requirements in middle ring near their linked skills
  const remainingReqs = requirements.filter(r => !starterReqIds.has(r.id));
  
  remainingReqs.forEach((req, i) => {
    const linkedSkills = getSkillsForRequirement(req.id);
    if (linkedSkills.length === 0) return;
    
    // Position near average angle of linked skills
    let avgAngle = 0;
    linkedSkills.forEach(skill => {
      avgAngle += skillAngles[skill.id] || 0;
    });
    avgAngle /= linkedSkills.length;
    
    const angleOffset = (i % 7 - 3) * 0.08;
    const radiusOffset = (i % 3) * 20;
    const x = centerX + Math.cos(avgAngle + angleOffset) * (midRadius + radiusOffset);
    const y = centerY + Math.sin(avgAngle + angleOffset) * (midRadius + radiusOffset);
    
    const isCompleted = completedIds.includes(req.id);
    const isShared = isSharedRequirement(req.id);
    const isAvailable = isRequirementAvailable(req.id, completedIds, starterReqIds);
    const isNextUp = nextUpReqIds.has(req.id);
    
    nodes.push({
      id: `req-${req.id}`,
      type: "requirement",
      position: { x: x - 15, y: y - 15 },
      data: {
        requirement: req,
        isCompleted,
        isShared,
        onClick: () => onReqClick(req),
        linkedSkills,
        isAvailable,
        isNextUp: isNextUp && !isCompleted,
      },
    });
  });
  
  // Position skills on outer ring
  sortedSkills.forEach((skill, i) => {
    const angle = skillAngles[skill.id];
    const x = centerX + Math.cos(angle) * skillRadius;
    const y = centerY + Math.sin(angle) * skillRadius;
    const progress = computeSkillProgress(skill.id, completedIds);
    
    nodes.push({
      id: `skill-${skill.id}`,
      type: "skill",
      position: { x: x - 40, y: y - 40 },
      data: {
        skill,
        progress,
        isEarned: progress.isEarned,
        onClick: () => onSkillClick(skill),
        isNextUp: false,
      },
    });
    
    // Connect requirements to skills with pipe edges
    const skillReqs = getRequirementsForSkill(skill.id);
    skillReqs.forEach(req => {
      const isCompleted = completedIds.includes(req.id);
      const isNextUp = nextUpReqIds.has(req.id) && !isCompleted;
      const colors = CATEGORY_COLORS[skill.category];
      
      edges.push({
        id: `edge-${req.id}-${skill.id}`,
        source: `req-${req.id}`,
        target: `skill-${skill.id}`,
        style: pipeEdgeStyle(isCompleted, isNextUp, colors.primary),
        type: "default",
      });
    });
  });
  
  return { nodes, edges };
}

// Pre-calculated star positions
const STAR_POSITIONS = Array.from({ length: 60 }).map((_, i) => ({
  width: ((i * 7) % 15) / 10 + 0.5,
  height: ((i * 11) % 15) / 10 + 0.5,
  left: ((i * 37) % 100),
  top: ((i * 53) % 100),
  opacity: ((i * 13) % 30) / 100 + 0.1,
  duration: ((i * 17) % 40) / 10 + 3,
  delay: ((i * 23) % 30) / 10,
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
          toast.success(`Completed! Credits ${linkedSkills.length} skills.`, {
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
  
  const completedCount = completedIds.length;
  const totalReqs = requirements.length;

  const containerClasses = isFullscreen 
    ? "fixed inset-0 z-50" 
    : "relative w-full h-[calc(100vh-80px)] min-h-[500px] rounded-xl overflow-hidden";
  
  return (
    <div className={containerClasses}>
      {/* Dark gradient background */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, #1e1b2e 0%, #13111a 40%, #0a090d 100%)",
        }}
      />
      
      {/* Subtle stars */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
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
      
      {/* Stats Panel - Top Left */}
      <div className="absolute top-3 left-3 z-20">
        <div className="bg-gradient-to-br from-stone-900/95 to-stone-950/95 backdrop-blur-sm rounded-xl px-4 py-3 border border-stone-700/50 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">{earnedCount}/16 Skills</p>
              <p className="text-xs text-stone-400">{completedCount}/{totalReqs} steps</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Fullscreen Button - Top Right */}
      <div className="absolute top-3 right-3 z-20">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="bg-gradient-to-br from-stone-900/95 to-stone-950/95 border-stone-700/50 text-white hover:bg-stone-800 shadow-xl"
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
      
      {/* Legend - Bottom Left */}
      <div className="absolute bottom-3 left-3 z-20">
        <div className="bg-gradient-to-br from-stone-900/90 to-stone-950/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-stone-700/30 text-[10px] text-stone-400 space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500" />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border-2 border-yellow-400/50 bg-stone-800" />
            <span>Next Step</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border-2 border-stone-600 bg-stone-800" />
            <span>Available</span>
          </div>
        </div>
      </div>
      
      {/* React Flow Canvas */}
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={2.5}
        defaultViewport={{ x: 0, y: 0, zoom: 0.7 }}
        proOptions={{ hideAttribution: true }}
        panOnScroll
        zoomOnPinch
        className="touch-pan-x touch-pan-y"
        data-testid="skill-constellation"
      >
        <Background color="#ffffff05" gap={50} />
        {isFullscreen && (
          <Controls 
            className="bg-stone-900/90 border-stone-700 rounded-lg" 
            showInteractive={false}
          />
        )}
      </ReactFlow>
      
      {/* Skill Detail Panel */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute top-0 right-0 h-full w-full sm:w-[380px] bg-gradient-to-b from-stone-900 to-stone-950 backdrop-blur-lg border-l border-stone-700/50 z-30 overflow-y-auto"
            data-testid="skill-panel"
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-white">{selectedSkill.name}</h2>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setSelectedSkill(null)}
                  className="text-stone-400 hover:text-white"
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
                        className="w-24 h-24 rounded-xl mx-auto mb-4 flex items-center justify-center relative overflow-hidden"
                        style={{
                          background: progress.isEarned 
                            ? `linear-gradient(135deg, ${colors.primary} 0%, ${colors.bg} 100%)`
                            : "linear-gradient(135deg, #292524 0%, #1c1917 100%)",
                          border: `3px solid ${colors.primary}`,
                          boxShadow: progress.isEarned ? `0 0 30px ${colors.glow}` : `0 0 15px ${colors.glow}`,
                        }}
                      >
                        {progress.isEarned ? (
                          <Star className="w-10 h-10 text-white fill-white" />
                        ) : (
                          <span className="text-2xl font-bold" style={{ color: colors.primary }}>
                            {progress.current}
                          </span>
                        )}
                        
                        {/* Progress bar at bottom */}
                        <div className="absolute bottom-0 left-0 right-0 h-2 bg-black/30">
                          <motion.div
                            className="h-full"
                            style={{ 
                              background: `linear-gradient(90deg, ${colors.primary}, #fbbf24)`,
                            }}
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, (progress.current / progress.target) * 100)}%` }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                      </div>
                      
                      <Badge style={{ backgroundColor: colors.bg, color: colors.primary }} className="capitalize">
                        {selectedSkill.category}
                      </Badge>
                      
                      <p className="text-stone-400 text-xs mt-3">{selectedSkill.description}</p>
                      
                      <div className="mt-4 text-center">
                        <span className="text-lg font-bold" style={{ color: progress.isEarned ? colors.primary : "white" }}>
                          {progress.current} / {progress.target} points
                        </span>
                        {progress.isEarned && (
                          <p className="text-xs font-medium mt-1" style={{ color: colors.primary }}>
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
                            className={`p-3 rounded-xl border cursor-pointer transition-all active:scale-[0.98] ${
                              isCompleted
                                ? "bg-gradient-to-r from-yellow-900/30 to-amber-900/20 border-yellow-600/50"
                                : "bg-stone-800/50 border-stone-700/50 hover:border-stone-600"
                            }`}
                            onClick={() => toggleRequirement(req.id)}
                            data-testid={`panel-req-${req.id}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="mt-0.5 flex-shrink-0">
                                {isCompleted ? (
                                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center">
                                    <CheckCircle2 className="w-3 h-3 text-white" />
                                  </div>
                                ) : (
                                  <div className="w-5 h-5 rounded-full border-2 border-stone-500 bg-stone-800" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1 flex-wrap">
                                  <span className={`text-sm font-medium ${isCompleted ? "text-yellow-200" : "text-white"}`}>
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
                              <Badge variant="outline" className="text-[10px] flex-shrink-0 border-stone-600">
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
      
      {/* Requirement Detail Panel */}
      <AnimatePresence>
        {selectedReq && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-stone-950 to-stone-900 backdrop-blur-lg border-t border-stone-700/50 z-30 rounded-t-2xl max-h-[60vh] overflow-y-auto"
            data-testid="req-panel"
          >
            <div className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    completedIds.includes(selectedReq.id)
                      ? "bg-gradient-to-br from-yellow-400 to-amber-500"
                      : "bg-stone-700"
                  }`}>
                    {completedIds.includes(selectedReq.id) ? (
                      <CheckCircle2 className="w-5 h-5 text-white" />
                    ) : (
                      <Unlock className="w-5 h-5 text-stone-400" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">{selectedReq.title}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px] border-stone-600">{selectedReq.points} pts</Badge>
                      {isSharedRequirement(selectedReq.id) && (
                        <Badge variant="outline" className="text-[10px] border-yellow-600/50 text-yellow-400">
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
                  className="text-stone-400 hover:text-white"
                  data-testid="close-req-panel"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="mb-4">
                <h3 className="text-xs font-medium text-stone-300 mb-2">Credits these skills:</h3>
                <div className="flex flex-wrap gap-2">
                  {getSkillsForRequirement(selectedReq.id).map(skill => {
                    const colors = CATEGORY_COLORS[skill.category];
                    const progress = computeSkillProgress(skill.id, completedIds);
                    return (
                      <div
                        key={skill.id}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer active:scale-95 transition-all"
                        style={{ 
                          background: `linear-gradient(135deg, ${colors.bg} 0%, transparent 100%)`,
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
                className={`w-full ${
                  completedIds.includes(selectedReq.id)
                    ? "bg-stone-700 hover:bg-stone-600"
                    : "bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500"
                }`}
                size="lg"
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
          0%, 100% { opacity: 0.1; }
          50% { opacity: 0.4; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.8; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
      `}</style>
    </div>
  );
}

export function SkillConstellation() {
  return (
    <ReactFlowProvider>
      <SkillConstellationInner />
    </ReactFlowProvider>
  );
}
