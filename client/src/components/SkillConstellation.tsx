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

// Check if requirement is available
function isRequirementAvailable(reqId: string, completedIds: string[], starterReqIds: Set<string>): boolean {
  if (starterReqIds.has(reqId)) return true;
  if (completedIds.includes(reqId)) return true;
  const linkedSkills = getSkillsForRequirement(reqId);
  for (const skill of linkedSkills) {
    const skillReqs = getRequirementsForSkill(skill.id);
    if (skillReqs.some(r => completedIds.includes(r.id))) return true;
  }
  return false;
}

// Skill node on outer ring - large and prominent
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
      className="relative cursor-pointer transition-all duration-300 hover:scale-110 group"
      onClick={onClick}
      data-testid={`skill-node-${skill.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="target" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="target" position={Position.Right} className="opacity-0" />
      
      {/* Outer glow */}
      {isEarned && (
        <div 
          className="absolute -inset-6 rounded-2xl"
          style={{ 
            background: `radial-gradient(ellipse at center, ${colors.glow} 0%, transparent 70%)`,
            filter: "blur(10px)",
            animation: "pulse 3s ease-in-out infinite",
          }}
        />
      )}
      
      {/* Main badge */}
      <div
        className="relative flex flex-col items-center justify-center rounded-2xl overflow-hidden"
        style={{
          width: 110,
          height: 70,
          background: isEarned 
            ? `linear-gradient(135deg, ${colors.primary} 0%, ${colors.bg} 100%)`
            : "linear-gradient(135deg, #1a1a2e 0%, #0f0f1a 100%)",
          border: `4px solid ${isEarned ? colors.primary : "#3a3a5c"}`,
          boxShadow: isEarned 
            ? `0 0 30px ${colors.glow}, 0 8px 32px rgba(0,0,0,0.5)`
            : "0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)",
        }}
      >
        {isEarned && (
          <Star className="absolute top-1 right-1 w-5 h-5 text-yellow-400 fill-yellow-400 drop-shadow-lg" />
        )}
        
        <span 
          className="text-sm font-bold text-center px-2 leading-tight"
          style={{ 
            color: isEarned ? "#fff" : colors.primary,
            textShadow: isEarned ? "0 2px 8px rgba(0,0,0,0.5)" : "none",
          }}
        >
          {skill.shortName}
        </span>
        
        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-2.5 bg-black/50">
          <div 
            className="h-full transition-all duration-500"
            style={{ 
              width: `${progressPercent}%`,
              background: isEarned 
                ? "linear-gradient(90deg, #fbbf24, #f59e0b)"
                : `linear-gradient(90deg, ${colors.primary}, ${colors.glow})`,
              boxShadow: `0 0 10px ${colors.glow}`,
            }}
          />
        </div>
        
        <span 
          className="text-[11px] font-semibold mt-0.5"
          style={{ color: isEarned ? "rgba(255,255,255,0.9)" : "#9ca3af" }}
        >
          {progress.current}/{progress.target}
        </span>
      </div>
    </div>
  );
};

// Requirement node - larger and more visible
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
  const nodeSize = isShared ? 44 : 36;
  
  return (
    <div
      className={`relative cursor-pointer transition-all duration-300 ${isAvailable ? "hover:scale-125" : ""}`}
      onClick={isAvailable ? onClick : undefined}
      data-testid={`req-node-${requirement.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
      
      {/* Glow effect */}
      {(isCompleted || isNextUp) && (
        <div 
          className="absolute rounded-full"
          style={{ 
            inset: -10,
            background: isCompleted 
              ? `radial-gradient(circle, ${colors.primary}90 0%, transparent 70%)`
              : "radial-gradient(circle, rgba(251,191,36,0.7) 0%, transparent 70%)",
            filter: "blur(6px)",
            animation: isNextUp ? "pulse 1.5s ease-in-out infinite" : "none",
          }}
        />
      )}
      
      {/* Main node */}
      <div
        className="relative flex items-center justify-center rounded-full transition-all"
        style={{
          width: nodeSize,
          height: nodeSize,
          background: isCompleted 
            ? `linear-gradient(135deg, ${colors.primary} 0%, ${colors.bg} 100%)`
            : isNextUp
              ? "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)"
              : isAvailable
                ? "linear-gradient(135deg, #3a3a5c 0%, #1a1a2e 100%)"
                : "linear-gradient(135deg, #252538 0%, #151520 100%)",
          border: `3px solid ${
            isCompleted ? colors.primary 
            : isNextUp ? "#fbbf24" 
            : isAvailable ? "#4a4a6c" 
            : "#2a2a3c"
          }`,
          boxShadow: isCompleted 
            ? `0 0 20px ${colors.glow}, 0 4px 16px rgba(0,0,0,0.4)`
            : isNextUp
              ? "0 0 25px rgba(251,191,36,0.5), 0 4px 16px rgba(0,0,0,0.4)"
              : "0 4px 16px rgba(0,0,0,0.5)",
        }}
      >
        {isCompleted ? (
          <CheckCircle2 className="w-5 h-5 text-white drop-shadow" />
        ) : isNextUp ? (
          <Sparkles className="w-4 h-4 text-white" />
        ) : isAvailable ? (
          isShared ? (
            <Share2 className="w-4 h-4 text-stone-300" />
          ) : (
            <Unlock className="w-4 h-4 text-stone-400" />
          )
        ) : (
          <Lock className="w-4 h-4 text-stone-500" />
        )}
      </div>
      
      {/* Label for locked nodes to make them visible */}
      {!isAvailable && (
        <div 
          className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] font-medium text-stone-500 whitespace-nowrap"
        >
          Locked
        </div>
      )}
    </div>
  );
};

// Center hub node
const CenterNode = ({ data }: NodeProps) => {
  return (
    <div className="relative" data-testid="center-node">
      <Handle type="source" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="source" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
      
      {/* Multiple glow layers */}
      <div 
        className="absolute rounded-full"
        style={{ 
          inset: -40,
          background: "radial-gradient(circle, rgba(251,191,36,0.5) 0%, rgba(251,191,36,0.15) 50%, transparent 70%)",
          filter: "blur(20px)",
          animation: "pulse 3s ease-in-out infinite",
        }}
      />
      
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{
          width: 100,
          height: 100,
          background: "linear-gradient(135deg, #fbbf24 0%, #d97706 50%, #92400e 100%)",
          border: "5px solid #fef3c7",
          boxShadow: "0 0 50px rgba(251,191,36,0.7), 0 0 100px rgba(251,191,36,0.3), inset 0 -8px 30px rgba(0,0,0,0.3), inset 0 8px 15px rgba(255,255,255,0.2)",
        }}
      >
        <div className="text-center">
          <Sparkles className="w-7 h-7 text-white mx-auto mb-1" />
          <span className="text-white font-bold text-sm tracking-wider">START</span>
        </div>
      </div>
    </div>
  );
};

const nodeTypes = {
  center: CenterNode,
  skill: SkillNode,
  requirement: RequirementNode,
};

// Get starter requirements (one per skill)
function getStarterRequirements(): RequirementConfig[] {
  const starters: RequirementConfig[] = [];
  const usedIds = new Set<string>();
  skills.forEach(skill => {
    const reqs = getRequirementsForSkill(skill.id);
    if (reqs.length > 0 && !usedIds.has(reqs[0].id)) {
      starters.push(reqs[0]);
      usedIds.add(reqs[0].id);
    }
  });
  return starters;
}

// Generate circular web layout
function generateCircularLayout(
  completedIds: string[], 
  onSkillClick: (s: SkillConfig) => void, 
  onReqClick: (r: RequirementConfig) => void
) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  
  const centerX = 600;
  const centerY = 500;
  const skillRadius = 420; // Skills on outer ring
  const innerRadius = 180; // Starter requirements
  const midRadius = 300; // Other requirements
  
  const starterReqs = getStarterRequirements();
  const starterReqIds = new Set(starterReqs.map(r => r.id));
  
  // Calculate next-up requirements
  const nextUpReqIds = new Set<string>();
  requirements.forEach(req => {
    if (!completedIds.includes(req.id) && isRequirementAvailable(req.id, completedIds, starterReqIds)) {
      const linkedSkills = getSkillsForRequirement(req.id);
      for (const skill of linkedSkills) {
        const skillReqs = getRequirementsForSkill(skill.id);
        if (skillReqs.some(r => completedIds.includes(r.id)) || starterReqIds.has(req.id)) {
          nextUpReqIds.add(req.id);
          break;
        }
      }
    }
  });
  
  // Sort skills by category for grouping
  const categoryOrder = ["outdoor", "combat", "craft", "trade", "knowledge", "service"];
  const sortedSkills = [...skills].sort((a, b) => {
    const catDiff = categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
    if (catDiff !== 0) return catDiff;
    return a.name.localeCompare(b.name);
  });
  
  // Position skills evenly around outer ring
  const skillAngles: Record<string, number> = {};
  const skillPositions: Record<string, { x: number; y: number }> = {};
  
  sortedSkills.forEach((skill, i) => {
    const angle = (i / sortedSkills.length) * 2 * Math.PI - Math.PI / 2;
    skillAngles[skill.id] = angle;
    
    const x = centerX + Math.cos(angle) * skillRadius;
    const y = centerY + Math.sin(angle) * skillRadius;
    skillPositions[skill.id] = { x, y };
    
    const progress = computeSkillProgress(skill.id, completedIds);
    
    nodes.push({
      id: `skill-${skill.id}`,
      type: "skill",
      position: { x: x - 55, y: y - 35 },
      data: {
        skill,
        progress,
        isEarned: progress.isEarned,
        onClick: () => onSkillClick(skill),
      },
    });
  });
  
  // Add center node
  nodes.push({
    id: "center",
    type: "center",
    position: { x: centerX - 50, y: centerY - 50 },
    data: {},
  });
  
  // Position requirements radiating outward from center toward their linked skills
  const reqPositions: Record<string, { x: number; y: number }> = {};
  
  requirements.forEach((req, i) => {
    const linkedSkills = getSkillsForRequirement(req.id);
    if (linkedSkills.length === 0) return;
    
    // Calculate average angle of linked skills
    let avgAngle = 0;
    let angleCount = 0;
    linkedSkills.forEach(skill => {
      if (skillAngles[skill.id] !== undefined) {
        avgAngle += skillAngles[skill.id];
        angleCount++;
      }
    });
    if (angleCount > 0) avgAngle /= angleCount;
    
    const isStarter = starterReqIds.has(req.id);
    
    // Starters closer to center, others in middle ring
    const radius = isStarter ? innerRadius : midRadius;
    
    // Slight offset to prevent overlap
    const angleOffset = ((i % 7) - 3) * 0.04;
    const radiusOffset = ((i % 3) - 1) * 25;
    
    const x = centerX + Math.cos(avgAngle + angleOffset) * (radius + radiusOffset);
    const y = centerY + Math.sin(avgAngle + angleOffset) * (radius + radiusOffset);
    
    reqPositions[req.id] = { x, y };
    
    const isCompleted = completedIds.includes(req.id);
    const isShared = isSharedRequirement(req.id);
    const isAvailable = isRequirementAvailable(req.id, completedIds, starterReqIds);
    const isNextUp = nextUpReqIds.has(req.id);
    
    nodes.push({
      id: `req-${req.id}`,
      type: "requirement",
      position: { x: x - 18, y: y - 18 },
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
  
  // Create tube/path connections
  // 1. Center to starter requirements (bold golden tubes)
  starterReqs.forEach(req => {
    const isCompleted = completedIds.includes(req.id);
    const isNextUp = nextUpReqIds.has(req.id);
    edges.push({
      id: `edge-center-${req.id}`,
      source: "center",
      target: `req-${req.id}`,
      style: {
        stroke: isCompleted ? "#fbbf24" : isNextUp ? "rgba(251,191,36,0.6)" : "rgba(100,100,140,0.4)",
        strokeWidth: isCompleted ? 6 : 4,
        strokeLinecap: "round",
        filter: isCompleted ? "drop-shadow(0 0 6px rgba(251,191,36,0.6))" : "none",
      },
    });
  });
  
  // 2. Requirements to their linked skills (colored tubes)
  requirements.forEach(req => {
    const linkedSkills = getSkillsForRequirement(req.id);
    const isCompleted = completedIds.includes(req.id);
    const isNextUp = nextUpReqIds.has(req.id);
    
    linkedSkills.forEach(skill => {
      const colors = CATEGORY_COLORS[skill.category];
      edges.push({
        id: `edge-${req.id}-${skill.id}`,
        source: `req-${req.id}`,
        target: `skill-${skill.id}`,
        style: {
          stroke: isCompleted ? colors.primary : isNextUp ? `${colors.primary}90` : "rgba(80,80,120,0.35)",
          strokeWidth: isCompleted ? 6 : 4,
          strokeLinecap: "round",
          filter: isCompleted 
            ? `drop-shadow(0 0 6px ${colors.glow})` 
            : isNextUp 
              ? `drop-shadow(0 0 4px ${colors.glow})`
              : "none",
        },
      });
    });
  });
  
  return { nodes, edges };
}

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
      fitView({ padding: 0.1, duration: 400 });
    }, 150);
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
        }
        
        linkedSkills.forEach(skill => {
          const newProgress = computeSkillProgress(skill.id, newIds);
          if (newProgress.isEarned && !computeSkillProgress(skill.id, prev).isEarned) {
            setTimeout(() => {
              toast.success(`${skill.name} Mastered!`, {
                icon: <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />,
                duration: 5000,
              });
            }, 500);
          }
        });
      }
      
      return newIds;
    });
  }, []);
  
  const { nodes, edges } = useMemo(() => 
    generateCircularLayout(completedIds, setSelectedSkill, setSelectedReq),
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
  
  const containerClasses = isFullscreen 
    ? "fixed inset-0 z-50" 
    : "relative w-full h-[calc(100vh-80px)] min-h-[700px] rounded-xl overflow-hidden";
  
  return (
    <div className={containerClasses}>
      {/* Bold dark background */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(180deg, #0a0a12 0%, #0d0d18 50%, #0a0a12 100%)",
        }}
      />
      
      {/* Subtle grid pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `
            radial-gradient(circle at center, rgba(251,191,36,0.08) 0%, transparent 60%),
            linear-gradient(rgba(60,60,100,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(60,60,100,0.1) 1px, transparent 1px)
          `,
          backgroundSize: "100% 100%, 50px 50px, 50px 50px",
        }}
      />
      
      {/* Title */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white tracking-wide" style={{ textShadow: "0 2px 20px rgba(251,191,36,0.3)" }}>
            THE SKILL WEB
          </h1>
          <p className="text-xs text-stone-400 mt-1">Complete Requirements • Earn Skills • No Double Work</p>
        </div>
      </div>
      
      {/* Stats panel */}
      <div className="absolute top-4 left-4 z-20">
        <div className="bg-black/80 backdrop-blur-sm rounded-xl px-4 py-3 border border-stone-700/50 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-lg font-bold text-white">{earnedCount}/16 Skills</p>
              <p className="text-xs text-stone-400">{completedIds.length}/{requirements.length} completed</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Fullscreen toggle */}
      <div className="absolute top-4 right-4 z-20">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="bg-black/80 border-stone-700/50 text-white hover:bg-stone-800 shadow-xl"
          data-testid="fullscreen-toggle"
        >
          {isFullscreen ? <><X className="w-4 h-4 mr-1" />Exit</> : <><Maximize2 className="w-4 h-4 mr-1" />Expand</>}
        </Button>
      </div>
      
      {/* Legend */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <div className="flex items-center gap-6 bg-black/80 backdrop-blur-sm rounded-full px-6 py-3 border border-stone-700/30">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-green-400 to-green-600 border-2 border-green-400 shadow-lg shadow-green-500/30" />
            <span className="text-sm text-white font-medium">Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 border-2 border-yellow-400 shadow-lg shadow-yellow-500/40 animate-pulse" />
            <span className="text-sm text-white font-medium">Next Step</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-stone-700 border-2 border-stone-500 flex items-center justify-center">
              <Lock className="w-2.5 h-2.5 text-stone-400" />
            </div>
            <span className="text-sm text-white font-medium">Locked</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            <span className="text-sm text-white font-medium">Mastered</span>
          </div>
        </div>
      </div>
      
      {/* React Flow */}
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.25}
        maxZoom={2}
        defaultViewport={{ x: 0, y: 0, zoom: 0.6 }}
        proOptions={{ hideAttribution: true }}
        panOnScroll
        zoomOnPinch
        className="touch-pan-x touch-pan-y"
        data-testid="skill-web"
      >
        <Background color="#ffffff05" gap={80} />
        {isFullscreen && <Controls className="bg-black/80 border-stone-700 rounded-lg" showInteractive={false} />}
      </ReactFlow>
      
      {/* Skill Detail Panel */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute top-0 right-0 h-full w-full sm:w-[400px] bg-gradient-to-b from-stone-900 to-stone-950 backdrop-blur-lg border-l border-stone-700/50 z-30 overflow-y-auto"
            data-testid="skill-panel"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">{selectedSkill.name}</h2>
                <Button variant="ghost" size="icon" onClick={() => setSelectedSkill(null)} className="text-stone-400 hover:text-white">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              {(() => {
                const progress = computeSkillProgress(selectedSkill.id, completedIds);
                const colors = CATEGORY_COLORS[selectedSkill.category];
                const linkedReqs = getRequirementsForSkill(selectedSkill.id);
                
                return (
                  <>
                    <div className="text-center mb-8">
                      <div
                        className="w-28 h-28 rounded-2xl mx-auto mb-4 flex items-center justify-center relative"
                        style={{
                          background: progress.isEarned 
                            ? `linear-gradient(135deg, ${colors.primary} 0%, ${colors.bg} 100%)`
                            : "linear-gradient(135deg, #1a1a2e 0%, #0f0f1a 100%)",
                          border: `4px solid ${colors.primary}`,
                          boxShadow: progress.isEarned ? `0 0 40px ${colors.glow}` : "0 8px 32px rgba(0,0,0,0.5)",
                        }}
                      >
                        {progress.isEarned ? (
                          <Star className="w-12 h-12 text-yellow-400 fill-yellow-400" />
                        ) : (
                          <span className="text-4xl font-bold" style={{ color: colors.primary }}>{progress.current}</span>
                        )}
                      </div>
                      
                      <Badge 
                        style={{ backgroundColor: `${colors.primary}22`, color: colors.primary, border: `1px solid ${colors.primary}` }} 
                        className="capitalize text-sm px-3 py-1"
                      >
                        {selectedSkill.category}
                      </Badge>
                      
                      <p className="text-stone-400 text-sm mt-4">{selectedSkill.description}</p>
                      
                      <div className="mt-4">
                        <span className="text-2xl font-bold text-white">{progress.current} / {progress.target}</span>
                        <span className="text-stone-400 ml-2">points</span>
                        {progress.isEarned && (
                          <p className="text-sm font-semibold mt-2" style={{ color: colors.primary }}>
                            <Star className="inline w-4 h-4 mr-1 fill-current" />Skill Mastered!
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <h3 className="font-bold text-white text-lg mb-4">Requirements</h3>
                    
                    <div className="space-y-3">
                      {linkedReqs.map(req => {
                        const isCompleted = completedIds.includes(req.id);
                        const shared = isSharedRequirement(req.id);
                        const otherSkills = shared ? getSkillsForRequirement(req.id).filter(s => s.id !== selectedSkill.id) : [];
                        
                        return (
                          <div
                            key={req.id}
                            className={`p-4 rounded-xl border cursor-pointer transition-all active:scale-[0.98] ${
                              isCompleted
                                ? "bg-gradient-to-r from-green-900/40 to-emerald-900/30 border-green-500/60"
                                : "bg-stone-800/60 border-stone-600/50 hover:border-stone-500"
                            }`}
                            onClick={() => toggleRequirement(req.id)}
                          >
                            <div className="flex items-start gap-4">
                              <div className="mt-0.5 flex-shrink-0">
                                {isCompleted ? (
                                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/30">
                                    <CheckCircle2 className="w-4 h-4 text-white" />
                                  </div>
                                ) : (
                                  <div className="w-6 h-6 rounded-full border-2 border-stone-500 bg-stone-700" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className={`text-sm font-semibold ${isCompleted ? "text-green-200" : "text-white"}`}>
                                  {req.title}
                                </span>
                                {shared && otherSkills.length > 0 && (
                                  <p className="text-xs text-yellow-500/80 mt-1 flex items-center gap-1">
                                    <Share2 className="w-3 h-3" />
                                    Also credits: {otherSkills.map(s => s.shortName).join(", ")}
                                  </p>
                                )}
                              </div>
                              <Badge variant="outline" className="text-xs flex-shrink-0 border-stone-500 text-stone-300">{req.points}pt</Badge>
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
            <div className="p-6">
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    completedIds.includes(selectedReq.id)
                      ? "bg-gradient-to-br from-green-400 to-emerald-500 shadow-lg shadow-green-500/30"
                      : "bg-stone-700"
                  }`}>
                    {completedIds.includes(selectedReq.id) ? <CheckCircle2 className="w-6 h-6 text-white" /> : <Unlock className="w-6 h-6 text-stone-400" />}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">{selectedReq.title}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs border-stone-600">{selectedReq.points} pts</Badge>
                      {isSharedRequirement(selectedReq.id) && (
                        <Badge variant="outline" className="text-xs border-yellow-500/50 text-yellow-400">
                          <Share2 className="w-3 h-3 mr-1" />Shared
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedReq(null)} className="text-stone-400 hover:text-white">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="mb-5">
                <h3 className="text-sm font-semibold text-stone-300 mb-3">Credits these skills:</h3>
                <div className="flex flex-wrap gap-2">
                  {getSkillsForRequirement(selectedReq.id).map(skill => {
                    const colors = CATEGORY_COLORS[skill.category];
                    const progress = computeSkillProgress(skill.id, completedIds);
                    return (
                      <div
                        key={skill.id}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg border cursor-pointer active:scale-95 transition-all"
                        style={{ background: `${colors.primary}20`, borderColor: colors.primary }}
                        onClick={() => { setSelectedReq(null); setSelectedSkill(skill); }}
                      >
                        {progress.isEarned && <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />}
                        <span style={{ color: colors.primary }} className="text-sm font-semibold">{skill.shortName}</span>
                        <ChevronRight className="w-4 h-4 text-stone-500" />
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <Button
                className={`w-full h-12 text-base font-semibold ${
                  completedIds.includes(selectedReq.id)
                    ? "bg-stone-700 hover:bg-stone-600"
                    : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 shadow-lg shadow-green-500/30"
                }`}
                onClick={() => toggleRequirement(selectedReq.id)}
              >
                {completedIds.includes(selectedReq.id) ? <><X className="w-5 h-5 mr-2" />Mark Incomplete</> : <><CheckCircle2 className="w-5 h-5 mr-2" />Mark Complete</>}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.1); }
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
