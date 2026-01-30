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
import { X, CheckCircle2, Star, Share2, ChevronRight, Sparkles, Maximize2, Lock } from "lucide-react";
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

// Category zone colors (inspired by reference image)
const ZONE_COLORS: Record<string, { primary: string; secondary: string; glow: string }> = {
  outdoor: { primary: "#22c55e", secondary: "#15803d", glow: "rgba(34,197,94,0.4)" },
  combat: { primary: "#3b82f6", secondary: "#1d4ed8", glow: "rgba(59,130,246,0.4)" },
  craft: { primary: "#f97316", secondary: "#c2410c", glow: "rgba(249,115,22,0.4)" },
  trade: { primary: "#ef4444", secondary: "#b91c1c", glow: "rgba(239,68,68,0.4)" },
  knowledge: { primary: "#8b5cf6", secondary: "#6d28d9", glow: "rgba(139,92,246,0.4)" },
  service: { primary: "#06b6d4", secondary: "#0891b2", glow: "rgba(6,182,212,0.4)" },
};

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

// Skill Badge Node - decorative border style like reference
const SkillBadgeNode = ({ data }: NodeProps) => {
  const { skill, progress, isEarned, onClick } = data as {
    skill: SkillConfig;
    progress: { current: number; target: number };
    isEarned: boolean;
    onClick: () => void;
  };
  
  const zone = ZONE_COLORS[skill.category] || ZONE_COLORS.knowledge;
  const progressPercent = Math.min(100, (progress.current / progress.target) * 100);
  
  return (
    <div
      className="relative cursor-pointer transition-all duration-300 hover:scale-105 group"
      onClick={onClick}
      data-testid={`skill-node-${skill.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="target" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="target" position={Position.Right} className="opacity-0" />
      
      {/* Outer glow for earned skills */}
      {isEarned && (
        <div 
          className="absolute -inset-4 rounded-2xl"
          style={{ 
            background: `radial-gradient(ellipse at center, ${zone.glow} 0%, transparent 70%)`,
            filter: "blur(8px)",
            animation: "pulse 3s ease-in-out infinite",
          }}
        />
      )}
      
      {/* Badge container with decorative border */}
      <div
        className="relative flex flex-col items-center justify-center px-4 py-2 rounded-xl overflow-hidden"
        style={{
          minWidth: 100,
          background: isEarned 
            ? `linear-gradient(135deg, ${zone.primary}22 0%, ${zone.secondary}44 100%)`
            : "linear-gradient(135deg, rgba(30,27,46,0.95) 0%, rgba(19,17,26,0.95) 100%)",
          border: `3px solid ${isEarned ? zone.primary : zone.secondary}`,
          boxShadow: isEarned 
            ? `0 0 20px ${zone.glow}, inset 0 0 20px ${zone.glow}`
            : `0 4px 20px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)`,
        }}
      >
        {/* Decorative corner accents */}
        <div 
          className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 rounded-tl-lg"
          style={{ borderColor: zone.primary }}
        />
        <div 
          className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 rounded-tr-lg"
          style={{ borderColor: zone.primary }}
        />
        <div 
          className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 rounded-bl-lg"
          style={{ borderColor: zone.primary }}
        />
        <div 
          className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 rounded-br-lg"
          style={{ borderColor: zone.primary }}
        />
        
        {isEarned && (
          <Star className="absolute -top-2 -right-2 w-5 h-5 text-yellow-400 fill-yellow-400 drop-shadow-lg" />
        )}
        
        <span 
          className="text-sm font-bold text-center tracking-wide"
          style={{ 
            color: isEarned ? "#fff" : zone.primary,
            textShadow: isEarned ? `0 0 10px ${zone.glow}` : "none",
          }}
        >
          {skill.shortName}
        </span>
        
        {/* Progress indicator */}
        <div className="flex items-center gap-1 mt-1">
          <div className="w-16 h-1.5 bg-black/40 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-500"
              style={{ 
                width: `${progressPercent}%`,
                background: isEarned 
                  ? "linear-gradient(90deg, #fbbf24, #f59e0b)"
                  : `linear-gradient(90deg, ${zone.primary}, ${zone.secondary})`,
              }}
            />
          </div>
          <span className="text-[9px] font-medium text-stone-400">
            {progress.current}/{progress.target}
          </span>
        </div>
      </div>
    </div>
  );
};

// Glowing requirement node - small circular with glow effect
const GlowingReqNode = ({ data }: NodeProps) => {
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
  const zone = primarySkill ? ZONE_COLORS[primarySkill.category] : ZONE_COLORS.knowledge;
  const nodeSize = isShared ? 28 : 22;
  
  return (
    <div
      className={`relative cursor-pointer transition-all duration-300 ${isAvailable ? "hover:scale-125" : "opacity-40"}`}
      onClick={isAvailable ? onClick : undefined}
      data-testid={`req-node-${requirement.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
      
      {/* Outer glow ring */}
      {(isCompleted || isNextUp) && (
        <div 
          className="absolute rounded-full"
          style={{ 
            inset: isCompleted ? -6 : -8,
            background: isCompleted 
              ? `radial-gradient(circle, ${zone.primary}80 0%, transparent 70%)`
              : "radial-gradient(circle, rgba(251,191,36,0.6) 0%, transparent 70%)",
            filter: "blur(4px)",
            animation: isNextUp ? "pulse 1.5s ease-in-out infinite" : "none",
          }}
        />
      )}
      
      {/* Core node */}
      <div
        className="relative flex items-center justify-center rounded-full transition-all"
        style={{
          width: nodeSize,
          height: nodeSize,
          background: isCompleted 
            ? `radial-gradient(circle at 30% 30%, ${zone.primary} 0%, ${zone.secondary} 100%)`
            : isNextUp
              ? "radial-gradient(circle at 30% 30%, #fbbf24 0%, #d97706 100%)"
              : isAvailable
                ? "radial-gradient(circle at 30% 30%, #57534e 0%, #292524 100%)"
                : "radial-gradient(circle at 30% 30%, #1c1917 0%, #0c0a09 100%)",
          boxShadow: isCompleted 
            ? `0 0 15px ${zone.primary}, 0 0 30px ${zone.glow}`
            : isNextUp
              ? "0 0 15px rgba(251,191,36,0.6), 0 0 30px rgba(251,191,36,0.3)"
              : "0 2px 8px rgba(0,0,0,0.4)",
        }}
      >
        {isCompleted && (
          <CheckCircle2 className="w-3 h-3 text-white drop-shadow" />
        )}
        {!isCompleted && !isAvailable && (
          <Lock className="w-2 h-2 text-stone-600" />
        )}
        {isShared && isAvailable && !isCompleted && (
          <Share2 className="w-2 h-2 text-stone-400" />
        )}
      </div>
    </div>
  );
};

// Central hub node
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
          inset: -30,
          background: "radial-gradient(circle, rgba(251,191,36,0.4) 0%, rgba(251,191,36,0.1) 50%, transparent 70%)",
          filter: "blur(15px)",
          animation: "pulse 3s ease-in-out infinite",
        }}
      />
      <div 
        className="absolute rounded-full"
        style={{ 
          inset: -15,
          background: "radial-gradient(circle, rgba(251,191,36,0.6) 0%, transparent 70%)",
          filter: "blur(8px)",
        }}
      />
      
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{
          width: 70,
          height: 70,
          background: "radial-gradient(circle at 30% 30%, #fbbf24 0%, #d97706 50%, #92400e 100%)",
          boxShadow: "0 0 40px rgba(251,191,36,0.6), inset 0 -5px 20px rgba(0,0,0,0.3), inset 0 5px 10px rgba(255,255,255,0.2)",
        }}
      >
        <div className="text-center">
          <Sparkles className="w-5 h-5 text-white mx-auto mb-0.5" />
          <span className="text-white font-bold text-[10px] tracking-wider">START</span>
        </div>
      </div>
    </div>
  );
};

const nodeTypes = {
  center: CenterNode,
  skill: SkillBadgeNode,
  requirement: GlowingReqNode,
};

// Get starter requirements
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
  return starters.slice(0, 16);
}

// Generate web layout with category grouping
function generateWebLayout(
  completedIds: string[], 
  onSkillClick: (s: SkillConfig) => void, 
  onReqClick: (r: RequirementConfig) => void
) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  
  const centerX = 500;
  const centerY = 450;
  
  // Category positions around the canvas (like reference image zones)
  const categoryPositions: Record<string, { x: number; y: number; angle: number }> = {
    outdoor: { x: 150, y: 150, angle: -2.5 },
    combat: { x: 150, y: 450, angle: -1.5 },
    service: { x: 150, y: 700, angle: -0.7 },
    craft: { x: 850, y: 150, angle: 0.5 },
    trade: { x: 850, y: 450, angle: 1.5 },
    knowledge: { x: 500, y: 750, angle: 2.3 },
  };
  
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
  
  // Add center node
  nodes.push({
    id: "center",
    type: "center",
    position: { x: centerX - 35, y: centerY - 35 },
    data: {},
  });
  
  // Group skills by category
  const skillsByCategory: Record<string, SkillConfig[]> = {};
  skills.forEach(skill => {
    if (!skillsByCategory[skill.category]) {
      skillsByCategory[skill.category] = [];
    }
    skillsByCategory[skill.category].push(skill);
  });
  
  // Position skills in category zones
  const skillPositions: Record<string, { x: number; y: number }> = {};
  
  Object.entries(skillsByCategory).forEach(([category, categorySkills]) => {
    const catPos = categoryPositions[category] || { x: 500, y: 400 };
    
    categorySkills.forEach((skill, i) => {
      // Arrange skills in a small grid within their zone
      const cols = Math.ceil(Math.sqrt(categorySkills.length));
      const row = Math.floor(i / cols);
      const col = i % cols;
      const spacing = 130;
      
      const x = catPos.x + (col - (cols - 1) / 2) * spacing;
      const y = catPos.y + row * 80;
      
      skillPositions[skill.id] = { x, y };
      
      const progress = computeSkillProgress(skill.id, completedIds);
      
      nodes.push({
        id: `skill-${skill.id}`,
        type: "skill",
        position: { x: x - 50, y: y - 25 },
        data: {
          skill,
          progress,
          isEarned: progress.isEarned,
          onClick: () => onSkillClick(skill),
        },
      });
    });
  });
  
  // Position requirements between center and skills
  const reqPositions: Record<string, { x: number; y: number }> = {};
  
  requirements.forEach((req, i) => {
    const linkedSkills = getSkillsForRequirement(req.id);
    if (linkedSkills.length === 0) return;
    
    // Calculate average position of linked skills
    let avgX = 0, avgY = 0;
    linkedSkills.forEach(skill => {
      const pos = skillPositions[skill.id];
      if (pos) {
        avgX += pos.x;
        avgY += pos.y;
      }
    });
    avgX /= linkedSkills.length;
    avgY /= linkedSkills.length;
    
    // Position requirement between center and average skill position
    const isStarter = starterReqIds.has(req.id);
    const t = isStarter ? 0.35 : 0.55 + (i % 5) * 0.05;
    const x = centerX + (avgX - centerX) * t + (i % 7 - 3) * 15;
    const y = centerY + (avgY - centerY) * t + ((i * 3) % 5 - 2) * 12;
    
    reqPositions[req.id] = { x, y };
    
    const isCompleted = completedIds.includes(req.id);
    const isShared = isSharedRequirement(req.id);
    const isAvailable = isRequirementAvailable(req.id, completedIds, starterReqIds);
    const isNextUp = nextUpReqIds.has(req.id);
    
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
        isAvailable,
        isNextUp: isNextUp && !isCompleted,
      },
    });
  });
  
  // Create web connections
  // 1. Center to starter requirements
  starterReqs.forEach(req => {
    const isCompleted = completedIds.includes(req.id);
    const isNextUp = nextUpReqIds.has(req.id);
    edges.push({
      id: `edge-center-${req.id}`,
      source: "center",
      target: `req-${req.id}`,
      style: {
        stroke: isCompleted ? "#fbbf24" : isNextUp ? "rgba(251,191,36,0.5)" : "rgba(120,113,108,0.3)",
        strokeWidth: isCompleted ? 3 : 2,
        filter: isCompleted ? "drop-shadow(0 0 4px rgba(251,191,36,0.5))" : "none",
      },
      animated: isNextUp && !isCompleted,
    });
  });
  
  // 2. Requirements to skills
  requirements.forEach(req => {
    const linkedSkills = getSkillsForRequirement(req.id);
    const isCompleted = completedIds.includes(req.id);
    const isNextUp = nextUpReqIds.has(req.id);
    
    linkedSkills.forEach(skill => {
      const zone = ZONE_COLORS[skill.category];
      edges.push({
        id: `edge-${req.id}-${skill.id}`,
        source: `req-${req.id}`,
        target: `skill-${skill.id}`,
        style: {
          stroke: isCompleted ? zone.primary : isNextUp ? `${zone.primary}80` : "rgba(120,113,108,0.2)",
          strokeWidth: isCompleted ? 2.5 : 1.5,
          filter: isCompleted ? `drop-shadow(0 0 3px ${zone.glow})` : "none",
        },
        animated: isNextUp && !isCompleted,
      });
    });
  });
  
  // 3. Web connections between adjacent requirements (creates mesh effect)
  const reqList = Object.entries(reqPositions);
  reqList.forEach(([reqId, pos], i) => {
    // Connect to nearby requirements
    reqList.slice(i + 1).forEach(([otherReqId, otherPos]) => {
      const dist = Math.sqrt(Math.pow(pos.x - otherPos.x, 2) + Math.pow(pos.y - otherPos.y, 2));
      if (dist < 100 && dist > 30) {
        const bothCompleted = completedIds.includes(reqId) && completedIds.includes(otherReqId);
        edges.push({
          id: `web-${reqId}-${otherReqId}`,
          source: `req-${reqId}`,
          target: `req-${otherReqId}`,
          style: {
            stroke: bothCompleted ? "rgba(251,191,36,0.3)" : "rgba(120,113,108,0.1)",
            strokeWidth: 1,
          },
        });
      }
    });
  });
  
  return { nodes, edges };
}

// Pre-calculated particles
const PARTICLES = Array.from({ length: 80 }).map((_, i) => ({
  size: ((i * 7) % 12) / 10 + 0.3,
  left: ((i * 37) % 100),
  top: ((i * 53) % 100),
  opacity: ((i * 13) % 25) / 100 + 0.05,
  duration: ((i * 17) % 50) / 10 + 4,
  delay: ((i * 23) % 40) / 10,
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
      fitView({ padding: 0.15, duration: 400 });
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
    generateWebLayout(completedIds, setSelectedSkill, setSelectedReq),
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
    : "relative w-full h-[calc(100vh-80px)] min-h-[600px] rounded-xl overflow-hidden";
  
  return (
    <div className={containerClasses}>
      {/* Gradient background with category zones */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at 15% 20%, rgba(34,197,94,0.15) 0%, transparent 40%),
            radial-gradient(ellipse at 15% 55%, rgba(59,130,246,0.15) 0%, transparent 40%),
            radial-gradient(ellipse at 85% 20%, rgba(249,115,22,0.15) 0%, transparent 40%),
            radial-gradient(ellipse at 85% 55%, rgba(239,68,68,0.15) 0%, transparent 40%),
            radial-gradient(ellipse at 50% 85%, rgba(139,92,246,0.12) 0%, transparent 40%),
            radial-gradient(ellipse at center, rgba(30,27,46,1) 0%, rgba(15,13,20,1) 100%)
          `,
        }}
      />
      
      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {PARTICLES.map((p, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.left}%`,
              top: `${p.top}%`,
              opacity: p.opacity,
              animation: `float ${p.duration}s ease-in-out infinite`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>
      
      {/* Category labels */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <div className="px-3 py-1.5 rounded-lg bg-green-900/60 border border-green-500/40 backdrop-blur-sm">
          <span className="text-green-400 font-bold text-sm tracking-wide">FIELD & SURVIVAL</span>
        </div>
      </div>
      <div className="absolute top-4 right-4 z-10 pointer-events-none">
        <div className="px-3 py-1.5 rounded-lg bg-orange-900/60 border border-orange-500/40 backdrop-blur-sm">
          <span className="text-orange-400 font-bold text-sm tracking-wide">CRAFT & TRADE</span>
        </div>
      </div>
      
      {/* Stats panel */}
      <div className="absolute bottom-4 left-4 z-20">
        <div className="bg-stone-900/90 backdrop-blur-sm rounded-xl px-4 py-3 border border-stone-700/50 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">{earnedCount}/16 Skills Mastered</p>
              <p className="text-xs text-stone-400">{completedIds.length}/{requirements.length} requirements</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Fullscreen toggle */}
      <div className="absolute bottom-4 right-4 z-20">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="bg-stone-900/90 border-stone-700/50 text-white hover:bg-stone-800 shadow-xl"
          data-testid="fullscreen-toggle"
        >
          {isFullscreen ? <><X className="w-4 h-4 mr-1" />Exit</> : <><Maximize2 className="w-4 h-4 mr-1" />Expand</>}
        </Button>
      </div>
      
      {/* Legend */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <div className="flex items-center gap-6 bg-stone-900/80 backdrop-blur-sm rounded-full px-5 py-2 border border-stone-700/30">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-lg shadow-green-500/30" />
            <span className="text-xs text-stone-300">Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 shadow-lg shadow-yellow-500/30 animate-pulse" />
            <span className="text-xs text-stone-300">Next Step</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-stone-300">Skill Mastered</span>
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
        minZoom={0.3}
        maxZoom={2}
        defaultViewport={{ x: 0, y: 0, zoom: 0.7 }}
        proOptions={{ hideAttribution: true }}
        panOnScroll
        zoomOnPinch
        className="touch-pan-x touch-pan-y"
        data-testid="skill-web"
      >
        <Background color="#ffffff03" gap={60} />
        {isFullscreen && <Controls className="bg-stone-900/90 border-stone-700 rounded-lg" showInteractive={false} />}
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
                const zone = ZONE_COLORS[selectedSkill.category];
                const linkedReqs = getRequirementsForSkill(selectedSkill.id);
                
                return (
                  <>
                    <div className="text-center mb-6">
                      <div
                        className="w-24 h-24 rounded-xl mx-auto mb-4 flex items-center justify-center relative"
                        style={{
                          background: progress.isEarned 
                            ? `linear-gradient(135deg, ${zone.primary}44 0%, ${zone.secondary}66 100%)`
                            : "linear-gradient(135deg, #292524 0%, #1c1917 100%)",
                          border: `3px solid ${zone.primary}`,
                          boxShadow: progress.isEarned ? `0 0 30px ${zone.glow}` : "none",
                        }}
                      >
                        {progress.isEarned ? (
                          <Star className="w-10 h-10 text-yellow-400 fill-yellow-400" />
                        ) : (
                          <span className="text-3xl font-bold" style={{ color: zone.primary }}>{progress.current}</span>
                        )}
                      </div>
                      
                      <Badge style={{ backgroundColor: `${zone.primary}22`, color: zone.primary, border: `1px solid ${zone.primary}44` }} className="capitalize">
                        {selectedSkill.category}
                      </Badge>
                      
                      <p className="text-stone-400 text-xs mt-3">{selectedSkill.description}</p>
                      
                      <div className="mt-4">
                        <span className="text-lg font-bold text-white">{progress.current} / {progress.target} points</span>
                        {progress.isEarned && (
                          <p className="text-xs font-medium mt-1" style={{ color: zone.primary }}>
                            <Star className="inline w-3 h-3 mr-1 fill-current" />Skill Mastered!
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-white text-sm mb-3">Requirements</h3>
                    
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
                                ? "bg-gradient-to-r from-green-900/30 to-emerald-900/20 border-green-600/50"
                                : "bg-stone-800/50 border-stone-700/50 hover:border-stone-600"
                            }`}
                            onClick={() => toggleRequirement(req.id)}
                          >
                            <div className="flex items-start gap-3">
                              <div className="mt-0.5 flex-shrink-0">
                                {isCompleted ? (
                                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                                    <CheckCircle2 className="w-3 h-3 text-white" />
                                  </div>
                                ) : (
                                  <div className="w-5 h-5 rounded-full border-2 border-stone-500 bg-stone-800" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className={`text-sm font-medium ${isCompleted ? "text-green-200" : "text-white"}`}>
                                  {req.title}
                                </span>
                                {shared && otherSkills.length > 0 && (
                                  <p className="text-[10px] text-yellow-600/80 mt-0.5 flex items-center gap-1">
                                    <Share2 className="w-2 h-2" />
                                    +{otherSkills.map(s => s.shortName).join(", ")}
                                  </p>
                                )}
                              </div>
                              <Badge variant="outline" className="text-[10px] flex-shrink-0 border-stone-600">{req.points}pt</Badge>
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
                      ? "bg-gradient-to-br from-green-400 to-emerald-500"
                      : "bg-stone-700"
                  }`}>
                    {completedIds.includes(selectedReq.id) ? <CheckCircle2 className="w-5 h-5 text-white" /> : <div className="w-4 h-4 rounded-full border-2 border-stone-500" />}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">{selectedReq.title}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px] border-stone-600">{selectedReq.points} pts</Badge>
                      {isSharedRequirement(selectedReq.id) && (
                        <Badge variant="outline" className="text-[10px] border-yellow-600/50 text-yellow-400">
                          <Share2 className="w-2 h-2 mr-0.5" />Shared
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedReq(null)} className="text-stone-400 hover:text-white">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="mb-4">
                <h3 className="text-xs font-medium text-stone-300 mb-2">Credits these skills:</h3>
                <div className="flex flex-wrap gap-2">
                  {getSkillsForRequirement(selectedReq.id).map(skill => {
                    const zone = ZONE_COLORS[skill.category];
                    const progress = computeSkillProgress(skill.id, completedIds);
                    return (
                      <div
                        key={skill.id}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer active:scale-95 transition-all"
                        style={{ background: `${zone.primary}15`, borderColor: `${zone.primary}50` }}
                        onClick={() => { setSelectedReq(null); setSelectedSkill(skill); }}
                      >
                        {progress.isEarned && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
                        <span style={{ color: zone.primary }} className="text-xs font-medium">{skill.shortName}</span>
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
                    : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500"
                }`}
                size="lg"
                onClick={() => toggleRequirement(selectedReq.id)}
              >
                {completedIds.includes(selectedReq.id) ? <><X className="w-4 h-4 mr-2" />Mark Incomplete</> : <><CheckCircle2 className="w-4 h-4 mr-2" />Mark Complete</>}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0.05; }
          50% { transform: translateY(-20px) translateX(10px); opacity: 0.2; }
        }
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
