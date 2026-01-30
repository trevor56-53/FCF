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
import { X, CheckCircle2, Star, Share2, ChevronRight, Sparkles, Maximize2, Lock, Unlock, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  skills,
  requirements,
  links,
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  getRequirementsForSkill,
  getSkillsForRequirement,
  isSharedRequirement,
  computeSkillProgress,
  getSkillsByCategory,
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

// Skill node - large badge on outer ring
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
      
      {isEarned && (
        <div 
          className="absolute -inset-6 rounded-2xl"
          style={{ 
            background: `radial-gradient(ellipse at center, ${colors.glow} 0%, transparent 70%)`,
            filter: "blur(12px)",
            animation: "glow-pulse 3s ease-in-out infinite",
          }}
        />
      )}
      
      <div
        className="relative flex flex-col items-center justify-center rounded-xl overflow-hidden"
        style={{
          width: 100,
          height: 65,
          background: isEarned 
            ? `linear-gradient(135deg, ${colors.primary} 0%, ${colors.bg} 100%)`
            : "linear-gradient(135deg, #1f1f30 0%, #12121c 100%)",
          border: `3px solid ${isEarned ? colors.primary : "#3a3a55"}`,
          boxShadow: isEarned 
            ? `0 0 25px ${colors.glow}, 0 6px 24px rgba(0,0,0,0.5)`
            : "0 6px 24px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
        }}
      >
        {isEarned && (
          <Star className="absolute top-1 right-1 w-4 h-4 text-yellow-400 fill-yellow-400 drop-shadow-lg" />
        )}
        
        <span 
          className="text-xs font-bold text-center px-1 leading-tight"
          style={{ 
            color: isEarned ? "#fff" : colors.primary,
            textShadow: isEarned ? "0 2px 6px rgba(0,0,0,0.5)" : "none",
          }}
        >
          {skill.shortName}
        </span>
        
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-black/40">
          <div 
            className="h-full transition-all duration-500"
            style={{ 
              width: `${progressPercent}%`,
              background: isEarned 
                ? "linear-gradient(90deg, #fbbf24, #f59e0b)"
                : `linear-gradient(90deg, ${colors.primary}, ${colors.glow})`,
              boxShadow: `0 0 8px ${colors.glow}`,
            }}
          />
        </div>
        
        <span 
          className="text-[10px] font-medium mt-0.5"
          style={{ color: isEarned ? "rgba(255,255,255,0.9)" : "#8b8b9e" }}
        >
          {progress.current}/{progress.target}
        </span>
      </div>
    </div>
  );
};

// Requirement node - smaller glowing circle
const RequirementNode = ({ data }: NodeProps) => {
  const { requirement, isCompleted, isShared, onClick, linkedSkills, isAvailable, isNextUp, isHighlighted } = data as {
    requirement: RequirementConfig;
    isCompleted: boolean;
    isShared: boolean;
    onClick: () => void;
    linkedSkills: SkillConfig[];
    isAvailable: boolean;
    isNextUp: boolean;
    isHighlighted: boolean;
  };
  
  const primarySkill = linkedSkills[0];
  const colors = primarySkill ? CATEGORY_COLORS[primarySkill.category] : CATEGORY_COLORS.knowledge;
  const nodeSize = isShared ? 38 : 30;
  
  return (
    <div
      className={`relative cursor-pointer transition-all duration-300 ${isAvailable ? "hover:scale-130" : ""} ${isHighlighted ? "z-50" : ""}`}
      onClick={isAvailable ? onClick : undefined}
      data-testid={`req-node-${requirement.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
      
      {(isCompleted || isNextUp || isHighlighted) && (
        <div 
          className="absolute rounded-full"
          style={{ 
            inset: isHighlighted ? -12 : -8,
            background: isHighlighted 
              ? "radial-gradient(circle, rgba(255,255,255,0.5) 0%, transparent 70%)"
              : isCompleted 
                ? `radial-gradient(circle, ${colors.primary}90 0%, transparent 70%)`
                : "radial-gradient(circle, rgba(251,191,36,0.6) 0%, transparent 70%)",
            filter: "blur(6px)",
            animation: (isNextUp || isHighlighted) ? "glow-pulse 1.5s ease-in-out infinite" : "none",
          }}
        />
      )}
      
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
                ? "linear-gradient(135deg, #3a3a55 0%, #1f1f30 100%)"
                : "linear-gradient(135deg, #222233 0%, #151520 100%)",
          border: `2px solid ${
            isCompleted ? colors.primary 
            : isNextUp ? "#fbbf24" 
            : isAvailable ? "#4a4a65" 
            : "#2a2a3c"
          }`,
          boxShadow: isCompleted 
            ? `0 0 18px ${colors.glow}, 0 3px 12px rgba(0,0,0,0.4)`
            : isNextUp
              ? "0 0 20px rgba(251,191,36,0.5), 0 3px 12px rgba(0,0,0,0.4)"
              : "0 3px 12px rgba(0,0,0,0.5)",
          opacity: isAvailable ? 1 : 0.5,
        }}
      >
        {isCompleted ? (
          <CheckCircle2 className="w-4 h-4 text-white drop-shadow" />
        ) : isNextUp ? (
          <Sparkles className="w-3 h-3 text-white" />
        ) : isAvailable ? (
          isShared ? (
            <Share2 className="w-3 h-3 text-stone-300" />
          ) : (
            <Unlock className="w-3 h-3 text-stone-400" />
          )
        ) : (
          <Lock className="w-3 h-3 text-stone-500" />
        )}
      </div>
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
      
      <div 
        className="absolute rounded-full"
        style={{ 
          inset: -35,
          background: "radial-gradient(circle, rgba(251,191,36,0.45) 0%, rgba(251,191,36,0.1) 50%, transparent 70%)",
          filter: "blur(18px)",
          animation: "glow-pulse 3s ease-in-out infinite",
        }}
      />
      
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{
          width: 90,
          height: 90,
          background: "linear-gradient(135deg, #fbbf24 0%, #d97706 50%, #92400e 100%)",
          border: "4px solid #fef3c7",
          boxShadow: "0 0 45px rgba(251,191,36,0.6), 0 0 90px rgba(251,191,36,0.3), inset 0 -6px 25px rgba(0,0,0,0.3), inset 0 6px 12px rgba(255,255,255,0.2)",
        }}
      >
        <div className="text-center">
          <Sparkles className="w-6 h-6 text-white mx-auto mb-0.5" />
          <span className="text-white font-bold text-xs tracking-wider">START</span>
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

function generateLayout(
  completedIds: string[], 
  onSkillClick: (s: SkillConfig) => void, 
  onReqClick: (r: RequirementConfig) => void,
  searchQuery: string,
  categoryFilter: string | null
) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  
  const centerX = 600;
  const centerY = 550;
  const skillRadius = 480;
  const innerRadius = 200;
  const midRadius = 340;
  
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
  
  // Search highlighting
  const searchLower = searchQuery.toLowerCase();
  const highlightedReqIds = new Set<string>();
  if (searchQuery.length > 1) {
    requirements.forEach(req => {
      if (req.title.toLowerCase().includes(searchLower)) {
        highlightedReqIds.add(req.id);
      }
    });
  }
  
  // Category order for grouping skills around the ring
  const categoryOrder = ["combat", "outdoor", "craft", "trade", "knowledge", "service"];
  const skillsByCategory = getSkillsByCategory();
  
  // Position skills by category arcs
  const skillAngles: Record<string, number> = {};
  const skillPositions: Record<string, { x: number; y: number }> = {};
  
  let skillIndex = 0;
  const totalSkills = skills.length;
  
  categoryOrder.forEach(category => {
    const categorySkills = skillsByCategory[category] || [];
    categorySkills.forEach(skill => {
      const angle = (skillIndex / totalSkills) * 2 * Math.PI - Math.PI / 2;
      skillAngles[skill.id] = angle;
      
      const x = centerX + Math.cos(angle) * skillRadius;
      const y = centerY + Math.sin(angle) * skillRadius;
      skillPositions[skill.id] = { x, y };
      
      const progress = computeSkillProgress(skill.id, completedIds);
      const isFiltered = categoryFilter && skill.category !== categoryFilter;
      
      nodes.push({
        id: `skill-${skill.id}`,
        type: "skill",
        position: { x: x - 50, y: y - 32 },
        data: {
          skill,
          progress,
          isEarned: progress.isEarned,
          onClick: () => onSkillClick(skill),
        },
        hidden: !!isFiltered,
      });
      
      skillIndex++;
    });
  });
  
  // Add center node
  nodes.push({
    id: "center",
    type: "center",
    position: { x: centerX - 45, y: centerY - 45 },
    data: {},
  });
  
  // Position requirements radiating outward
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
    const isShared = isSharedRequirement(req.id);
    
    // Shared requirements closer to center, starters in inner ring, others in mid ring
    let radius = isShared ? innerRadius - 30 : isStarter ? innerRadius : midRadius;
    
    // Slight offset to reduce overlap
    const angleOffset = ((i % 11) - 5) * 0.035;
    const radiusOffset = ((i % 5) - 2) * 18;
    
    const x = centerX + Math.cos(avgAngle + angleOffset) * (radius + radiusOffset);
    const y = centerY + Math.sin(avgAngle + angleOffset) * (radius + radiusOffset);
    
    reqPositions[req.id] = { x, y };
    
    const isCompleted = completedIds.includes(req.id);
    const isAvailable = isRequirementAvailable(req.id, completedIds, starterReqIds);
    const isNextUp = nextUpReqIds.has(req.id);
    const isHighlighted = highlightedReqIds.has(req.id);
    
    // Filter by category
    const isFiltered = categoryFilter && !linkedSkills.some(s => s.category === categoryFilter);
    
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
        isHighlighted,
      },
      hidden: !!isFiltered,
    });
  });
  
  // Create edges
  // Center to starters
  starterReqs.forEach(req => {
    const isCompleted = completedIds.includes(req.id);
    const isNextUp = nextUpReqIds.has(req.id);
    const linkedSkills = getSkillsForRequirement(req.id);
    const isFiltered = categoryFilter && !linkedSkills.some(s => s.category === categoryFilter);
    
    edges.push({
      id: `edge-center-${req.id}`,
      source: "center",
      target: `req-${req.id}`,
      style: {
        stroke: isCompleted ? "#fbbf24" : isNextUp ? "rgba(251,191,36,0.5)" : "rgba(90,90,120,0.35)",
        strokeWidth: isCompleted ? 5 : 3,
        strokeLinecap: "round",
        filter: isCompleted ? "drop-shadow(0 0 5px rgba(251,191,36,0.5))" : "none",
      },
      hidden: !!isFiltered,
    });
  });
  
  // Requirements to skills
  links.forEach(link => {
    const isCompleted = completedIds.includes(link.requirementId);
    const isNextUp = nextUpReqIds.has(link.requirementId);
    const skill = skills.find(s => s.id === link.skillId);
    if (!skill) return;
    
    const colors = CATEGORY_COLORS[skill.category];
    const isFiltered = categoryFilter && skill.category !== categoryFilter;
    
    edges.push({
      id: `edge-${link.requirementId}-${link.skillId}`,
      source: `req-${link.requirementId}`,
      target: `skill-${link.skillId}`,
      style: {
        stroke: isCompleted ? colors.primary : isNextUp ? `${colors.primary}80` : "rgba(80,80,110,0.25)",
        strokeWidth: isCompleted ? 5 : 3,
        strokeLinecap: "round",
        filter: isCompleted 
          ? `drop-shadow(0 0 5px ${colors.glow})` 
          : isNextUp 
            ? `drop-shadow(0 0 3px ${colors.glow})`
            : "none",
      },
      hidden: !!isFiltered,
    });
  });
  
  return { nodes, edges };
}

function SkillConstellationInner() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<SkillConfig | null>(null);
  const [selectedReq, setSelectedReq] = useState<RequirementConfig | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const { fitView } = useReactFlow();
  
  useEffect(() => {
    setCompletedIds(loadProgress());
  }, []);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({ padding: 0.08, duration: 400 });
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
    generateLayout(completedIds, setSelectedSkill, setSelectedReq, searchQuery, categoryFilter),
    [completedIds, searchQuery, categoryFilter]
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
  
  const sharedCount = useMemo(() => 
    requirements.filter(r => isSharedRequirement(r.id)).length,
    []
  );
  
  const containerClasses = isFullscreen 
    ? "fixed inset-0 z-50" 
    : "relative w-full h-[calc(100vh-80px)] min-h-[700px] rounded-xl overflow-hidden";
  
  return (
    <div className={containerClasses}>
      {/* Textured parchment-like background */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at center, rgba(35,30,45,1) 0%, rgba(18,16,24,1) 60%, rgba(10,8,14,1) 100%)
          `,
        }}
      />
      
      {/* Subtle texture overlay */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 30%, rgba(251,191,36,0.08) 0%, transparent 35%),
            radial-gradient(circle at 80% 70%, rgba(139,92,246,0.08) 0%, transparent 35%),
            radial-gradient(circle at 50% 50%, rgba(34,197,94,0.05) 0%, transparent 50%)
          `,
        }}
      />
      
      {/* Grid pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-15"
        style={{
          backgroundImage: `
            linear-gradient(rgba(100,100,150,0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(100,100,150,0.08) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />
      
      {/* Title */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <div className="text-center">
          <h1 className="text-xl font-bold text-white tracking-wide" style={{ textShadow: "0 2px 15px rgba(251,191,36,0.3)" }}>
            THE SKILL WEB
          </h1>
          <p className="text-[10px] text-stone-400 mt-0.5">Complete Requirements • Earn Skills • No Double Work</p>
        </div>
      </div>
      
      {/* Search & Filter */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <Input
            placeholder="Search requirements..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 w-48 h-8 bg-black/80 border-stone-700/50 text-white text-xs placeholder:text-stone-500"
            data-testid="search-input"
          />
        </div>
        
        <div className="flex flex-wrap gap-1">
          <Button
            size="sm"
            variant={categoryFilter === null ? "default" : "outline"}
            onClick={() => setCategoryFilter(null)}
            className={`h-6 px-2 text-[10px] ${categoryFilter === null ? "bg-stone-600" : "bg-black/60 border-stone-700/50 text-stone-300"}`}
          >
            All
          </Button>
          {Object.entries(CATEGORY_LABELS).slice(0, 4).map(([key, label]) => (
            <Button
              key={key}
              size="sm"
              variant={categoryFilter === key ? "default" : "outline"}
              onClick={() => setCategoryFilter(categoryFilter === key ? null : key)}
              className={`h-6 px-2 text-[10px] ${
                categoryFilter === key 
                  ? "" 
                  : "bg-black/60 border-stone-700/50"
              }`}
              style={categoryFilter === key ? { 
                backgroundColor: CATEGORY_COLORS[key]?.primary,
                borderColor: CATEGORY_COLORS[key]?.primary,
              } : {
                color: CATEGORY_COLORS[key]?.primary,
              }}
            >
              {label.split(" ")[0]}
            </Button>
          ))}
        </div>
      </div>
      
      {/* Stats panel */}
      <div className="absolute top-3 right-3 z-20">
        <div className="bg-black/80 backdrop-blur-sm rounded-xl px-3 py-2 border border-stone-700/50 shadow-xl">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">{earnedCount}/16 Skills</p>
              <p className="text-[10px] text-stone-400">{completedIds.length}/{requirements.length} reqs</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Fullscreen toggle */}
      <div className="absolute bottom-3 right-3 z-20">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="bg-black/80 border-stone-700/50 text-white hover:bg-stone-800 shadow-xl h-8"
          data-testid="fullscreen-toggle"
        >
          {isFullscreen ? <><X className="w-4 h-4 mr-1" />Exit</> : <><Maximize2 className="w-4 h-4 mr-1" />Expand</>}
        </Button>
      </div>
      
      {/* Legend */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <div className="flex items-center gap-4 bg-black/75 backdrop-blur-sm rounded-full px-4 py-2 border border-stone-700/30">
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-full bg-gradient-to-br from-green-400 to-green-600 border-2 border-green-400 shadow-lg shadow-green-500/30" />
            <span className="text-[10px] text-white font-medium">Done</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 border-2 border-yellow-400 shadow-lg shadow-yellow-500/30 animate-pulse" />
            <span className="text-[10px] text-white font-medium">Next</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Share2 className="w-4 h-4 text-purple-400" />
            <span className="text-[10px] text-white font-medium">Shared ({sharedCount})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-[10px] text-white font-medium">Earned</span>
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
        minZoom={0.2}
        maxZoom={2.5}
        defaultViewport={{ x: 0, y: 0, zoom: 0.55 }}
        proOptions={{ hideAttribution: true }}
        panOnScroll
        zoomOnPinch
        className="touch-pan-x touch-pan-y"
        data-testid="skill-web"
      >
        <Background color="#ffffff04" gap={80} />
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
            className="absolute top-0 right-0 h-full w-full sm:w-[380px] bg-gradient-to-b from-stone-900 to-stone-950 backdrop-blur-lg border-l border-stone-700/50 z-30 overflow-y-auto"
            data-testid="skill-panel"
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-white">{selectedSkill.name}</h2>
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
                    <div className="text-center mb-6">
                      <div
                        className="w-24 h-24 rounded-2xl mx-auto mb-4 flex items-center justify-center relative"
                        style={{
                          background: progress.isEarned 
                            ? `linear-gradient(135deg, ${colors.primary} 0%, ${colors.bg} 100%)`
                            : "linear-gradient(135deg, #1f1f30 0%, #12121c 100%)",
                          border: `4px solid ${colors.primary}`,
                          boxShadow: progress.isEarned ? `0 0 35px ${colors.glow}` : "0 6px 24px rgba(0,0,0,0.5)",
                        }}
                      >
                        {progress.isEarned ? (
                          <Star className="w-10 h-10 text-yellow-400 fill-yellow-400" />
                        ) : (
                          <span className="text-3xl font-bold" style={{ color: colors.primary }}>{progress.current}</span>
                        )}
                      </div>
                      
                      <Badge 
                        style={{ backgroundColor: `${colors.primary}22`, color: colors.primary, border: `1px solid ${colors.primary}` }} 
                        className="capitalize text-sm px-3 py-1"
                      >
                        {CATEGORY_LABELS[selectedSkill.category] || selectedSkill.category}
                      </Badge>
                      
                      <p className="text-stone-400 text-sm mt-3">{selectedSkill.description}</p>
                      
                      <div className="mt-4">
                        <span className="text-xl font-bold text-white">{progress.current} / {progress.target}</span>
                        <span className="text-stone-400 ml-2">points</span>
                        {progress.isEarned && (
                          <p className="text-sm font-semibold mt-2" style={{ color: colors.primary }}>
                            <Star className="inline w-4 h-4 mr-1 fill-current" />Skill Mastered!
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <h3 className="font-bold text-white text-base mb-3">Requirements ({linkedReqs.length})</h3>
                    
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
                                ? "bg-gradient-to-r from-green-900/40 to-emerald-900/30 border-green-500/60"
                                : "bg-stone-800/60 border-stone-600/50 hover:border-stone-500"
                            }`}
                            onClick={() => toggleRequirement(req.id)}
                          >
                            <div className="flex items-start gap-3">
                              <div className="mt-0.5 flex-shrink-0">
                                {isCompleted ? (
                                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/30">
                                    <CheckCircle2 className="w-3 h-3 text-white" />
                                  </div>
                                ) : (
                                  <div className="w-5 h-5 rounded-full border-2 border-stone-500 bg-stone-700" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className={`text-sm font-medium ${isCompleted ? "text-green-200" : "text-white"}`}>
                                  {req.title}
                                </span>
                                {shared && otherSkills.length > 0 && (
                                  <p className="text-[10px] text-yellow-500/80 mt-0.5 flex items-center gap-1">
                                    <Share2 className="w-2 h-2" />
                                    +{otherSkills.map(s => s.shortName).join(", ")}
                                  </p>
                                )}
                              </div>
                              <Badge variant="outline" className="text-[10px] flex-shrink-0 border-stone-500 text-stone-300">{req.points}pt</Badge>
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
                      ? "bg-gradient-to-br from-green-400 to-emerald-500 shadow-lg shadow-green-500/30"
                      : "bg-stone-700"
                  }`}>
                    {completedIds.includes(selectedReq.id) ? <CheckCircle2 className="w-5 h-5 text-white" /> : <Unlock className="w-5 h-5 text-stone-400" />}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">{selectedReq.title}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px] border-stone-600">{selectedReq.points} pts</Badge>
                      {isSharedRequirement(selectedReq.id) && (
                        <Badge variant="outline" className="text-[10px] border-yellow-500/50 text-yellow-400">
                          <Share2 className="w-2 h-2 mr-1" />Shared
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedReq(null)} className="text-stone-400 hover:text-white">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              {selectedReq.description && (
                <p className="text-sm text-stone-400 mb-4">{selectedReq.description}</p>
              )}
              
              <div className="mb-4">
                <h3 className="text-xs font-semibold text-stone-300 mb-2">Credits these skills:</h3>
                <div className="flex flex-wrap gap-2">
                  {getSkillsForRequirement(selectedReq.id).map(skill => {
                    const colors = CATEGORY_COLORS[skill.category];
                    const progress = computeSkillProgress(skill.id, completedIds);
                    return (
                      <div
                        key={skill.id}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer active:scale-95 transition-all"
                        style={{ background: `${colors.primary}18`, borderColor: `${colors.primary}60` }}
                        onClick={() => { setSelectedReq(null); setSelectedSkill(skill); }}
                      >
                        {progress.isEarned && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
                        <span style={{ color: colors.primary }} className="text-xs font-semibold">{skill.shortName}</span>
                        <ChevronRight className="w-3 h-3 text-stone-500" />
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <Button
                className={`w-full h-11 text-sm font-semibold ${
                  completedIds.includes(selectedReq.id)
                    ? "bg-stone-700 hover:bg-stone-600"
                    : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 shadow-lg shadow-green-500/30"
                }`}
                onClick={() => toggleRequirement(selectedReq.id)}
              >
                {completedIds.includes(selectedReq.id) ? <><X className="w-4 h-4 mr-2" />Mark Incomplete</> : <><CheckCircle2 className="w-4 h-4 mr-2" />Mark Complete</>}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <style>{`
        @keyframes glow-pulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.08); }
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
