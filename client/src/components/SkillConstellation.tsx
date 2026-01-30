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
import { X, CheckCircle2, Star, Share2, ChevronRight, Sparkles, Maximize2, Lock, Unlock, Diamond, Play, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import skillsWebData from "@/data/skills-web.json";

const STORAGE_KEY = "fcf-skill-web-3x3-progress";

interface Skill {
  id: string;
  name: string;
  shortName: string;
  targetPoints: number;
  category: string;
  color: string;
  glowColor: string;
  description: string;
}

interface Requirement {
  id: string;
  title: string;
  points: number;
  tag: string;
  clusterId: string;
  isStart?: boolean;
  isFinal?: boolean;
  shared?: string[];
}

interface Cluster {
  id: string;
  name: string;
  position: { x: number; y: number };
  skillId: string;
}

interface Link {
  skillId: string;
  requirementId: string;
}

interface FlowEdge {
  fromId: string;
  toId: string;
  skillId: string;
}

const skills: Skill[] = skillsWebData.skills as Skill[];
const requirements: Requirement[] = skillsWebData.requirements as Requirement[];
const clusters: Cluster[] = skillsWebData.clusters as Cluster[];
const links: Link[] = skillsWebData.links as Link[];
const flowEdges: FlowEdge[] = skillsWebData.flowEdges as FlowEdge[];
const finalNodePerSkill: Record<string, string> = skillsWebData.finalNodePerSkill;
const startNodesPerSkill: Record<string, string[]> = skillsWebData.startNodesPerSkill;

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

function getSkillsForRequirement(reqId: string): Skill[] {
  const skillIds = links.filter(l => l.requirementId === reqId).map(l => l.skillId);
  return skills.filter(s => skillIds.includes(s.id));
}

function getRequirementsForSkill(skillId: string): Requirement[] {
  const reqIds = links.filter(l => l.skillId === skillId).map(l => l.requirementId);
  return requirements.filter(r => reqIds.includes(r.id));
}

function computeSkillProgress(skillId: string, completedIds: string[]): { current: number; target: number; isEarned: boolean } {
  const reqs = getRequirementsForSkill(skillId);
  let current = 0;
  reqs.forEach(r => {
    if (completedIds.includes(r.id)) {
      current += r.points;
    }
  });
  const skill = skills.find(s => s.id === skillId);
  const target = skill?.targetPoints || 15;
  return { current, target, isEarned: current >= target };
}

function isSharedRequirement(reqId: string): boolean {
  const req = requirements.find(r => r.id === reqId);
  return !!(req?.shared && req.shared.length > 1);
}

function isRequirementAvailable(reqId: string, skillId: string, completedIds: string[]): boolean {
  const req = requirements.find(r => r.id === reqId);
  if (!req) return false;
  
  if (completedIds.includes(reqId)) return false;
  
  if (req.isStart) return true;
  
  const incomingEdges = flowEdges.filter(e => e.toId === reqId && e.skillId === skillId);
  if (incomingEdges.length === 0) return true;
  
  return incomingEdges.some(edge => completedIds.includes(edge.fromId));
}

function isFinalNodeAvailable(skillId: string, completedIds: string[]): boolean {
  const finalNodeId = finalNodePerSkill[skillId];
  if (!finalNodeId) return false;
  
  const finalReq = requirements.find(r => r.id === finalNodeId);
  if (!finalReq) return false;
  
  const progress = computeSkillProgress(skillId, completedIds);
  const pointsNeeded = progress.target - progress.current;
  
  return pointsNeeded === finalReq.points;
}

function getValidNextSteps(skillId: string, completedIds: string[]): Requirement[] {
  const skillReqs = getRequirementsForSkill(skillId);
  const progress = computeSkillProgress(skillId, completedIds);
  const remaining = progress.target - progress.current;
  
  if (remaining <= 0) return [];
  
  return skillReqs.filter(req => {
    if (completedIds.includes(req.id)) return false;
    if (req.points > remaining) return false;
    
    if (req.isFinal) {
      return isFinalNodeAvailable(skillId, completedIds);
    }
    
    return isRequirementAvailable(req.id, skillId, completedIds);
  });
}

// Skill node - large outer ring node
const SkillNode = ({ data }: NodeProps) => {
  const { skill, progress, isEarned, onClick } = data as {
    skill: Skill;
    progress: { current: number; target: number };
    isEarned: boolean;
    onClick: () => void;
  };
  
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
      
      {isEarned && (
        <div 
          className="absolute -inset-8 rounded-full"
          style={{ 
            background: `radial-gradient(ellipse at center, ${skill.glowColor} 0%, transparent 70%)`,
            filter: "blur(15px)",
            animation: "glow-pulse 2s ease-in-out infinite",
          }}
        />
      )}
      
      <div
        className="relative flex flex-col items-center justify-center rounded-2xl overflow-hidden"
        style={{
          width: 120,
          height: 80,
          background: isEarned 
            ? `linear-gradient(135deg, ${skill.color} 0%, ${skill.color}44 100%)`
            : "linear-gradient(135deg, #1f1f30 0%, #12121c 100%)",
          border: `4px solid ${isEarned ? skill.color : "#3a3a55"}`,
          boxShadow: isEarned 
            ? `0 0 35px ${skill.glowColor}, 0 8px 32px rgba(0,0,0,0.5)`
            : "0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
        }}
      >
        {isEarned && (
          <Trophy className="absolute top-1 right-1 w-5 h-5 text-yellow-400 fill-yellow-400 drop-shadow-lg" />
        )}
        
        <span 
          className="text-sm font-bold text-center px-2 leading-tight"
          style={{ 
            color: isEarned ? "#fff" : skill.color,
            textShadow: isEarned ? "0 2px 8px rgba(0,0,0,0.5)" : "none",
          }}
        >
          {skill.shortName}
        </span>
        
        <div className="absolute bottom-0 left-0 right-0 h-2.5 bg-black/50">
          <div 
            className="h-full transition-all duration-500"
            style={{ 
              width: `${progressPercent}%`,
              background: isEarned 
                ? "linear-gradient(90deg, #fbbf24, #f59e0b)"
                : `linear-gradient(90deg, ${skill.color}, ${skill.glowColor})`,
              boxShadow: `0 0 10px ${skill.glowColor}`,
            }}
          />
        </div>
        
        <span 
          className="text-xs font-semibold mt-1"
          style={{ color: isEarned ? "rgba(255,255,255,0.95)" : "#8b8b9e" }}
        >
          {progress.current}/{progress.target}
        </span>
      </div>
    </div>
  );
};

// Start requirement node - slightly bigger
const StartNode = ({ data }: NodeProps) => {
  const { requirement, isCompleted, onClick, linkedSkills, isAvailable } = data as {
    requirement: Requirement;
    isCompleted: boolean;
    onClick: () => void;
    linkedSkills: Skill[];
    isAvailable: boolean;
  };
  
  const primarySkill = linkedSkills[0];
  const color = primarySkill?.color || "#22c55e";
  const glowColor = primarySkill?.glowColor || "rgba(34,197,94,0.6)";
  
  return (
    <div
      className={`relative cursor-pointer transition-all duration-300 ${isAvailable ? "hover:scale-115" : ""}`}
      onClick={isAvailable ? onClick : undefined}
      data-testid={`req-start-${requirement.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
      
      {isCompleted && (
        <div 
          className="absolute rounded-full"
          style={{ 
            inset: -10,
            background: `radial-gradient(circle, ${color}90 0%, transparent 70%)`,
            filter: "blur(8px)",
          }}
        />
      )}
      
      <div
        className="relative flex items-center justify-center rounded-full transition-all"
        style={{
          width: 44,
          height: 44,
          background: isCompleted 
            ? `linear-gradient(135deg, ${color} 0%, ${color}66 100%)`
            : isAvailable
              ? "linear-gradient(135deg, #3a3a55 0%, #1f1f30 100%)"
              : "linear-gradient(135deg, #222233 0%, #151520 100%)",
          border: `3px solid ${isCompleted ? color : isAvailable ? "#5a5a75" : "#2a2a3c"}`,
          boxShadow: isCompleted 
            ? `0 0 20px ${glowColor}, 0 4px 16px rgba(0,0,0,0.4)`
            : "0 4px 16px rgba(0,0,0,0.5)",
          opacity: isAvailable ? 1 : 0.5,
        }}
      >
        {isCompleted ? (
          <CheckCircle2 className="w-5 h-5 text-white drop-shadow" />
        ) : isAvailable ? (
          <Play className="w-4 h-4 text-stone-300" />
        ) : (
          <Lock className="w-4 h-4 text-stone-500" />
        )}
      </div>
      
      <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <span className="text-[9px] font-medium text-stone-400">{requirement.points}pt</span>
      </div>
    </div>
  );
};

// Regular requirement node
const RequirementNode = ({ data }: NodeProps) => {
  const { requirement, isCompleted, isShared, onClick, linkedSkills, isAvailable, isNextUp } = data as {
    requirement: Requirement;
    isCompleted: boolean;
    isShared: boolean;
    onClick: () => void;
    linkedSkills: Skill[];
    isAvailable: boolean;
    isNextUp: boolean;
  };
  
  const primarySkill = linkedSkills[0];
  const color = primarySkill?.color || "#22c55e";
  const glowColor = primarySkill?.glowColor || "rgba(34,197,94,0.6)";
  
  return (
    <div
      className={`relative cursor-pointer transition-all duration-300 ${isAvailable ? "hover:scale-120" : ""}`}
      onClick={isAvailable ? onClick : undefined}
      data-testid={`req-node-${requirement.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
      
      {(isCompleted || isNextUp) && (
        <div 
          className="absolute rounded-full"
          style={{ 
            inset: -8,
            background: isCompleted 
              ? `radial-gradient(circle, ${color}90 0%, transparent 70%)`
              : "radial-gradient(circle, rgba(251,191,36,0.6) 0%, transparent 70%)",
            filter: "blur(6px)",
            animation: isNextUp ? "glow-pulse 1.5s ease-in-out infinite" : "none",
          }}
        />
      )}
      
      <div
        className="relative flex items-center justify-center rounded-full transition-all"
        style={{
          width: isShared ? 38 : 32,
          height: isShared ? 38 : 32,
          background: isCompleted 
            ? `linear-gradient(135deg, ${color} 0%, ${color}66 100%)`
            : isNextUp
              ? "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)"
              : isAvailable
                ? "linear-gradient(135deg, #3a3a55 0%, #1f1f30 100%)"
                : "linear-gradient(135deg, #222233 0%, #151520 100%)",
          border: `2px solid ${
            isCompleted ? color 
            : isNextUp ? "#fbbf24" 
            : isAvailable ? "#4a4a65" 
            : "#2a2a3c"
          }`,
          boxShadow: isCompleted 
            ? `0 0 18px ${glowColor}, 0 3px 12px rgba(0,0,0,0.4)`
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
          isShared ? <Share2 className="w-3 h-3 text-stone-300" /> : <Unlock className="w-3 h-3 text-stone-400" />
        ) : (
          <Lock className="w-3 h-3 text-stone-500" />
        )}
      </div>
    </div>
  );
};

// Final node - diamond shape
const FinalNode = ({ data }: NodeProps) => {
  const { requirement, isCompleted, onClick, linkedSkills, isAvailable } = data as {
    requirement: Requirement;
    isCompleted: boolean;
    onClick: () => void;
    linkedSkills: Skill[];
    isAvailable: boolean;
  };
  
  const primarySkill = linkedSkills[0];
  const color = primarySkill?.color || "#22c55e";
  const glowColor = primarySkill?.glowColor || "rgba(34,197,94,0.6)";
  
  return (
    <div
      className={`relative cursor-pointer transition-all duration-300 ${isAvailable ? "hover:scale-115" : ""}`}
      onClick={isAvailable ? onClick : undefined}
      data-testid={`req-final-${requirement.id}`}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
      
      {(isCompleted || isAvailable) && (
        <div 
          className="absolute"
          style={{ 
            inset: -12,
            background: isCompleted 
              ? `radial-gradient(circle, ${color} 0%, transparent 70%)`
              : "radial-gradient(circle, rgba(251,191,36,0.7) 0%, transparent 70%)",
            filter: "blur(10px)",
            animation: isAvailable && !isCompleted ? "glow-pulse 1s ease-in-out infinite" : "none",
          }}
        />
      )}
      
      <div
        className="relative flex items-center justify-center transition-all"
        style={{
          width: 48,
          height: 48,
          background: isCompleted 
            ? `linear-gradient(135deg, ${color} 0%, ${color}66 100%)`
            : isAvailable
              ? "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)"
              : "linear-gradient(135deg, #222233 0%, #151520 100%)",
          border: `3px solid ${isCompleted ? color : isAvailable ? "#fbbf24" : "#2a2a3c"}`,
          boxShadow: isCompleted 
            ? `0 0 25px ${glowColor}, 0 4px 16px rgba(0,0,0,0.4)`
            : isAvailable
              ? "0 0 30px rgba(251,191,36,0.6), 0 4px 16px rgba(0,0,0,0.4)"
              : "0 4px 16px rgba(0,0,0,0.5)",
          opacity: isAvailable || isCompleted ? 1 : 0.4,
          transform: "rotate(45deg)",
          borderRadius: 8,
        }}
      >
        <div style={{ transform: "rotate(-45deg)" }}>
          {isCompleted ? (
            <Star className="w-5 h-5 text-yellow-300 fill-yellow-300 drop-shadow" />
          ) : isAvailable ? (
            <Diamond className="w-5 h-5 text-white" />
          ) : (
            <Lock className="w-4 h-4 text-stone-500" />
          )}
        </div>
      </div>
      
      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <span className="text-[10px] font-bold text-yellow-400">FINAL</span>
      </div>
    </div>
  );
};

// Cluster label node
const ClusterNode = ({ data }: NodeProps) => {
  const { cluster } = data as { cluster: Cluster };
  const skill = skills.find(s => s.id === cluster.skillId);
  
  return (
    <div className="pointer-events-none" data-testid={`cluster-${cluster.id}`}>
      <div 
        className="px-3 py-1.5 rounded-lg"
        style={{
          background: `${skill?.color}15`,
          border: `1px dashed ${skill?.color}40`,
        }}
      >
        <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: skill?.color }}>
          {cluster.name}
        </span>
      </div>
    </div>
  );
};

const nodeTypes = {
  skill: SkillNode,
  startReq: StartNode,
  requirement: RequirementNode,
  finalReq: FinalNode,
  cluster: ClusterNode,
};

function generateLayout(
  completedIds: string[], 
  onSkillClick: (s: Skill) => void, 
  onReqClick: (r: Requirement) => void
) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  
  // Skill positions on outer ring
  const skillPositions: Record<string, { x: number; y: number }> = {
    archer: { x: 50, y: 280 },
    blacksmith: { x: 900, y: 80 },
    cook: { x: 900, y: 480 },
  };
  
  // Add skill nodes
  skills.forEach(skill => {
    const pos = skillPositions[skill.id] || { x: 0, y: 0 };
    const progress = computeSkillProgress(skill.id, completedIds);
    
    nodes.push({
      id: `skill-${skill.id}`,
      type: "skill",
      position: { x: pos.x, y: pos.y },
      data: {
        skill,
        progress,
        isEarned: progress.isEarned,
        onClick: () => onSkillClick(skill),
      },
    });
  });
  
  // Add cluster labels
  clusters.forEach(cluster => {
    nodes.push({
      id: `cluster-${cluster.id}`,
      type: "cluster",
      position: { x: cluster.position.x - 40, y: cluster.position.y - 80 },
      data: { cluster },
      draggable: false,
      selectable: false,
    });
  });
  
  // Requirement positions within clusters
  const clusterReqPositions: Record<string, { x: number; y: number }[]> = {
    shooting: [
      { x: 220, y: 200 }, { x: 300, y: 180 }, { x: 380, y: 200 },
      { x: 250, y: 280 }, { x: 340, y: 280 },
      { x: 280, y: 360 }, { x: 370, y: 360 },
      { x: 320, y: 440 },
    ],
    forge: [
      { x: 580, y: 100 }, { x: 680, y: 80 }, { x: 580, y: 180 }, { x: 680, y: 180 },
      { x: 620, y: 260 }, { x: 720, y: 260 },
      { x: 670, y: 340 },
      { x: 750, y: 180 },
    ],
    camp: [
      { x: 580, y: 400 }, { x: 680, y: 380 },
      { x: 620, y: 480 }, { x: 720, y: 480 },
      { x: 580, y: 560 }, { x: 680, y: 560 },
      { x: 770, y: 480 },
      { x: 720, y: 640 },
    ],
  };
  
  // Group requirements by cluster for proper positioning
  const reqsByCluster: Record<string, Requirement[]> = {};
  requirements.forEach(req => {
    if (!reqsByCluster[req.clusterId]) reqsByCluster[req.clusterId] = [];
    reqsByCluster[req.clusterId].push(req);
  });
  
  // Add requirement nodes with per-cluster indexing
  requirements.forEach((req) => {
    const clusterPositions = clusterReqPositions[req.clusterId] || [];
    const clusterReqs = reqsByCluster[req.clusterId] || [];
    const clusterIndex = clusterReqs.findIndex(r => r.id === req.id);
    const pos = clusterPositions[clusterIndex] || { x: 400, y: 300 };
    
    const linkedSkills = getSkillsForRequirement(req.id);
    const isCompleted = completedIds.includes(req.id);
    const isShared = isSharedRequirement(req.id);
    
    // Check availability for any linked skill
    let isAvailable = false;
    let isNextUp = false;
    
    linkedSkills.forEach(skill => {
      if (req.isFinal) {
        if (isFinalNodeAvailable(skill.id, completedIds)) {
          isAvailable = true;
          isNextUp = true;
        }
      } else if (isRequirementAvailable(req.id, skill.id, completedIds)) {
        isAvailable = true;
        const validSteps = getValidNextSteps(skill.id, completedIds);
        if (validSteps.some(r => r.id === req.id)) {
          isNextUp = true;
        }
      }
    });
    
    let nodeType = "requirement";
    if (req.isStart) nodeType = "startReq";
    if (req.isFinal) nodeType = "finalReq";
    
    nodes.push({
      id: `req-${req.id}`,
      type: nodeType,
      position: pos,
      data: {
        requirement: req,
        isCompleted,
        isShared,
        onClick: () => onReqClick(req),
        linkedSkills,
        isAvailable: isAvailable || isCompleted,
        isNextUp: isNextUp && !isCompleted,
      },
    });
  });
  
  // Create flow edges between requirements
  flowEdges.forEach(edge => {
    const skill = skills.find(s => s.id === edge.skillId);
    if (!skill) return;
    
    const fromCompleted = completedIds.includes(edge.fromId);
    const toCompleted = completedIds.includes(edge.toId);
    
    edges.push({
      id: `edge-${edge.fromId}-${edge.toId}-${edge.skillId}`,
      source: `req-${edge.fromId}`,
      target: `req-${edge.toId}`,
      style: {
        stroke: fromCompleted && toCompleted 
          ? skill.color 
          : fromCompleted 
            ? `${skill.color}80` 
            : "rgba(80,80,110,0.3)",
        strokeWidth: fromCompleted && toCompleted ? 4 : 2,
        strokeLinecap: "round" as const,
        filter: fromCompleted && toCompleted 
          ? `drop-shadow(0 0 6px ${skill.glowColor})` 
          : "none",
      },
      animated: fromCompleted && !toCompleted,
    });
  });
  
  // Create edges from final nodes to skills
  Object.entries(finalNodePerSkill).forEach(([skillId, finalNodeId]) => {
    const skill = skills.find(s => s.id === skillId);
    if (!skill) return;
    
    const isCompleted = completedIds.includes(finalNodeId);
    const progress = computeSkillProgress(skillId, completedIds);
    
    edges.push({
      id: `edge-final-${skillId}`,
      source: `req-${finalNodeId}`,
      target: `skill-${skillId}`,
      style: {
        stroke: isCompleted || progress.isEarned 
          ? skill.color 
          : "rgba(80,80,110,0.3)",
        strokeWidth: isCompleted ? 5 : 3,
        strokeLinecap: "round" as const,
        filter: isCompleted 
          ? `drop-shadow(0 0 8px ${skill.glowColor})` 
          : "none",
        strokeDasharray: isCompleted ? "none" : "8 4",
      },
    });
  });
  
  return { nodes, edges };
}

function SkillConstellationInner() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [selectedReq, setSelectedReq] = useState<Requirement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { fitView } = useReactFlow();
  
  useEffect(() => {
    setCompletedIds(loadProgress());
  }, []);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({ padding: 0.12, duration: 400 });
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
                icon: <Trophy className="w-4 h-4 text-yellow-400 fill-yellow-400" />,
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
  
  const containerClasses = isFullscreen 
    ? "fixed inset-0 z-50" 
    : "relative w-full h-[calc(100vh-80px)] min-h-[700px] rounded-xl overflow-hidden";
  
  return (
    <div className={containerClasses}>
      {/* Dark textured background */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at 30% 20%, rgba(34,197,94,0.06) 0%, transparent 40%),
            radial-gradient(ellipse at 70% 30%, rgba(139,92,246,0.06) 0%, transparent 40%),
            radial-gradient(ellipse at 70% 70%, rgba(6,182,212,0.06) 0%, transparent 40%),
            radial-gradient(ellipse at center, #1a1825 0%, #0d0c12 100%)
          `,
        }}
      />
      
      {/* Grid pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(100,100,150,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(100,100,150,0.06) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }}
      />
      
      {/* Title */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <div className="text-center">
          <h1 className="text-xl font-bold text-white tracking-wide" style={{ textShadow: "0 2px 15px rgba(251,191,36,0.3)" }}>
            SKILL WEB PROTOTYPE
          </h1>
          <p className="text-[10px] text-stone-400 mt-0.5">3 Skills • 3 Clusters • Multiple Paths to 15</p>
        </div>
      </div>
      
      {/* Progress widget */}
      <div className="absolute top-3 left-3 z-20">
        <div className="bg-black/80 backdrop-blur-sm rounded-xl px-4 py-3 border border-stone-700/50 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center shadow-lg">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">{earnedCount}/{skills.length} Skills</p>
              <p className="text-[10px] text-stone-400">{completedIds.length} requirements done</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Legend */}
      <div className="absolute top-3 right-3 z-20">
        <div className="bg-black/80 backdrop-blur-sm rounded-xl px-3 py-2 border border-stone-700/50 shadow-xl">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Play className="w-3 h-3 text-stone-400" />
              <span className="text-[9px] text-stone-300">Start Node</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 animate-pulse" />
              <span className="text-[9px] text-stone-300">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <Diamond className="w-3 h-3 text-yellow-400" />
              <span className="text-[9px] text-stone-300">Final (=15)</span>
            </div>
            <div className="flex items-center gap-2">
              <Share2 className="w-3 h-3 text-purple-400" />
              <span className="text-[9px] text-stone-300">Shared</span>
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
                const linkedReqs = getRequirementsForSkill(selectedSkill.id);
                const validNextSteps = getValidNextSteps(selectedSkill.id, completedIds);
                const completedReqs = linkedReqs.filter(r => completedIds.includes(r.id));
                
                return (
                  <>
                    <div className="text-center mb-6">
                      <div
                        className="w-24 h-24 rounded-2xl mx-auto mb-4 flex items-center justify-center relative"
                        style={{
                          background: progress.isEarned 
                            ? `linear-gradient(135deg, ${selectedSkill.color} 0%, ${selectedSkill.color}44 100%)`
                            : "linear-gradient(135deg, #1f1f30 0%, #12121c 100%)",
                          border: `4px solid ${selectedSkill.color}`,
                          boxShadow: progress.isEarned ? `0 0 35px ${selectedSkill.glowColor}` : "0 6px 24px rgba(0,0,0,0.5)",
                        }}
                      >
                        {progress.isEarned ? (
                          <Trophy className="w-10 h-10 text-yellow-400 fill-yellow-400" />
                        ) : (
                          <span className="text-3xl font-bold" style={{ color: selectedSkill.color }}>{progress.current}</span>
                        )}
                      </div>
                      
                      <Badge 
                        style={{ backgroundColor: `${selectedSkill.color}22`, color: selectedSkill.color, border: `1px solid ${selectedSkill.color}` }} 
                        className="capitalize text-sm px-3 py-1"
                      >
                        {selectedSkill.category}
                      </Badge>
                      
                      <p className="text-stone-400 text-sm mt-3">{selectedSkill.description}</p>
                      
                      <div className="mt-4">
                        <span className="text-2xl font-bold text-white">{progress.current} / {progress.target}</span>
                        <span className="text-stone-400 ml-2">points</span>
                        {progress.isEarned && (
                          <p className="text-sm font-semibold mt-2" style={{ color: selectedSkill.color }}>
                            <Trophy className="inline w-4 h-4 mr-1 fill-current" />Skill Mastered!
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {!progress.isEarned && validNextSteps.length > 0 && (
                      <>
                        <h3 className="font-bold text-yellow-400 text-base mb-3 flex items-center gap-2">
                          <Sparkles className="w-4 h-4" />
                          Valid Next Steps ({validNextSteps.length})
                        </h3>
                        
                        <div className="space-y-2 mb-6">
                          {validNextSteps.map(req => {
                            const shared = req.shared && req.shared.length > 1;
                            
                            return (
                              <div
                                key={req.id}
                                className="p-3 rounded-xl border cursor-pointer transition-all active:scale-[0.98] bg-gradient-to-r from-yellow-900/30 to-amber-900/20 border-yellow-500/50 hover:border-yellow-400"
                                onClick={() => { setSelectedSkill(null); toggleRequirement(req.id); }}
                              >
                                <div className="flex items-center gap-3">
                                  {req.isFinal ? (
                                    <Diamond className="w-5 h-5 text-yellow-400" />
                                  ) : (
                                    <Sparkles className="w-5 h-5 text-yellow-400" />
                                  )}
                                  <div className="flex-1">
                                    <span className="text-sm font-medium text-yellow-100">{req.title}</span>
                                    {shared && (
                                      <p className="text-[10px] text-purple-400 mt-0.5">Shared requirement</p>
                                    )}
                                  </div>
                                  <Badge variant="outline" className="text-[10px] border-yellow-500 text-yellow-300">+{req.points}pt</Badge>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                    
                    <h3 className="font-bold text-green-400 text-base mb-3">Completed ({completedReqs.length})</h3>
                    
                    <div className="space-y-2 mb-6">
                      {completedReqs.length === 0 ? (
                        <p className="text-stone-500 text-sm">No requirements completed yet</p>
                      ) : (
                        completedReqs.map(req => (
                          <div
                            key={req.id}
                            className="p-3 rounded-xl border cursor-pointer transition-all bg-gradient-to-r from-green-900/40 to-emerald-900/30 border-green-500/60"
                            onClick={() => toggleRequirement(req.id)}
                          >
                            <div className="flex items-center gap-3">
                              <CheckCircle2 className="w-5 h-5 text-green-400" />
                              <span className="text-sm font-medium text-green-200 flex-1">{req.title}</span>
                              <Badge variant="outline" className="text-[10px] border-green-500 text-green-300">{req.points}pt</Badge>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    
                    <h3 className="font-bold text-stone-400 text-base mb-3">All Requirements ({linkedReqs.length})</h3>
                    
                    <div className="space-y-2">
                      {linkedReqs.filter(r => !completedIds.includes(r.id)).map(req => {
                        const shared = req.shared && req.shared.length > 1;
                        
                        return (
                          <div
                            key={req.id}
                            className="p-3 rounded-xl border bg-stone-800/60 border-stone-600/50"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-5 h-5 rounded-full border-2 border-stone-500 bg-stone-700" />
                              <div className="flex-1">
                                <span className="text-sm font-medium text-stone-300">{req.title}</span>
                                {shared && (
                                  <p className="text-[10px] text-purple-400 mt-0.5 flex items-center gap-1">
                                    <Share2 className="w-2 h-2" />Shared
                                  </p>
                                )}
                                {req.isFinal && (
                                  <p className="text-[10px] text-yellow-500 mt-0.5">Final mastery test</p>
                                )}
                              </div>
                              <Badge variant="outline" className="text-[10px] border-stone-500 text-stone-400">{req.points}pt</Badge>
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
                      : selectedReq.isFinal
                        ? "bg-gradient-to-br from-yellow-400 to-amber-500"
                        : "bg-stone-700"
                  }`}>
                    {completedIds.includes(selectedReq.id) ? (
                      <CheckCircle2 className="w-5 h-5 text-white" />
                    ) : selectedReq.isFinal ? (
                      <Diamond className="w-5 h-5 text-white" />
                    ) : (
                      <Unlock className="w-5 h-5 text-stone-400" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">{selectedReq.title}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px] border-stone-600">{selectedReq.points} pts</Badge>
                      <Badge variant="outline" className="text-[10px] border-stone-600">{selectedReq.tag}</Badge>
                      {selectedReq.shared && selectedReq.shared.length > 1 && (
                        <Badge variant="outline" className="text-[10px] border-yellow-500/50 text-yellow-400">
                          <Share2 className="w-2 h-2 mr-1" />Shared
                        </Badge>
                      )}
                      {selectedReq.isFinal && (
                        <Badge variant="outline" className="text-[10px] border-yellow-500 text-yellow-400">
                          <Diamond className="w-2 h-2 mr-1" />Final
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
                <h3 className="text-xs font-semibold text-stone-300 mb-2">Credits these skills:</h3>
                <div className="flex flex-wrap gap-2">
                  {getSkillsForRequirement(selectedReq.id).map(skill => {
                    const progress = computeSkillProgress(skill.id, completedIds);
                    return (
                      <div
                        key={skill.id}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer active:scale-95 transition-all"
                        style={{ background: `${skill.color}18`, borderColor: `${skill.color}60` }}
                        onClick={() => { setSelectedReq(null); setSelectedSkill(skill); }}
                      >
                        {progress.isEarned && <Trophy className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
                        <span style={{ color: skill.color }} className="text-xs font-semibold">{skill.shortName}</span>
                        <span className="text-[10px] text-stone-400">{progress.current}/{progress.target}</span>
                        <ChevronRight className="w-3 h-3 text-stone-500" />
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {(() => {
                const linkedSkills = getSkillsForRequirement(selectedReq.id);
                let canComplete = false;
                
                linkedSkills.forEach(skill => {
                  if (selectedReq.isFinal) {
                    if (isFinalNodeAvailable(skill.id, completedIds)) canComplete = true;
                  } else if (isRequirementAvailable(selectedReq.id, skill.id, completedIds)) {
                    canComplete = true;
                  }
                });
                
                return (
                  <Button
                    className={`w-full h-11 text-sm font-semibold ${
                      completedIds.includes(selectedReq.id)
                        ? "bg-stone-700 hover:bg-stone-600"
                        : canComplete
                          ? "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 shadow-lg shadow-green-500/30"
                          : "bg-stone-700 opacity-50 cursor-not-allowed"
                    }`}
                    onClick={() => {
                      if (completedIds.includes(selectedReq.id) || canComplete) {
                        toggleRequirement(selectedReq.id);
                      }
                    }}
                    disabled={!completedIds.includes(selectedReq.id) && !canComplete}
                  >
                    {completedIds.includes(selectedReq.id) ? (
                      <><X className="w-4 h-4 mr-2" />Mark Incomplete</>
                    ) : canComplete ? (
                      <><CheckCircle2 className="w-4 h-4 mr-2" />Complete (+{selectedReq.points}pt)</>
                    ) : (
                      <><Lock className="w-4 h-4 mr-2" />Not Available Yet</>
                    )}
                  </Button>
                );
              })()}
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
