import { useState, useCallback, useMemo, useEffect } from "react";
import {
  ReactFlow,
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Position,
  Handle,
  NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, Circle, Star, Share2, ChevronRight, Sparkles, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  skills,
  requirements,
  links,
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

const SkillNode = ({ data }: NodeProps) => {
  const { skill, progress, isEarned, onClick, completedIds } = data as {
    skill: SkillConfig;
    progress: { current: number; target: number };
    isEarned: boolean;
    onClick: () => void;
    completedIds: string[];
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
        className="relative flex flex-col items-center justify-center rounded-full border-4 transition-all"
        style={{
          width: 90,
          height: 90,
          backgroundColor: isEarned ? colors.primary : "#1c1917",
          borderColor: colors.primary,
          boxShadow: isEarned 
            ? `0 0 30px ${colors.glow}, 0 0 60px ${colors.glow}` 
            : `0 0 15px ${colors.glow}`,
        }}
      >
        {isEarned && (
          <Star className="absolute -top-3 -right-1 w-6 h-6 text-yellow-400 fill-yellow-400 drop-shadow-lg" />
        )}
        
        <span 
          className="text-xs font-bold text-center px-1 leading-tight"
          style={{ color: isEarned ? "#fff" : colors.primary }}
        >
          {skill.shortName}
        </span>
        <span 
          className="text-xs mt-1"
          style={{ color: isEarned ? "rgba(255,255,255,0.8)" : "#a8a29e" }}
        >
          {progress.current}/{progress.target}
        </span>
        
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle
            cx="45"
            cy="45"
            r="40"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="4"
          />
          <circle
            cx="45"
            cy="45"
            r="40"
            fill="none"
            stroke={colors.primary}
            strokeWidth="4"
            strokeDasharray={`${progressPercent * 2.51} 251`}
            className="transition-all duration-500"
          />
        </svg>
      </div>
      
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </div>
  );
};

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
          width: isShared ? 32 : 24,
          height: isShared ? 32 : 24,
          backgroundColor: isCompleted ? (isShared ? "#fbbf24" : colors.primary) : "#292524",
          borderColor: isShared ? "#fbbf24" : (isCompleted ? colors.primary : "#57534e"),
          boxShadow: isCompleted ? `0 0 12px ${isShared ? "rgba(251,191,36,0.6)" : colors.glow}` : "none",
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
      
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </div>
  );
};

const nodeTypes = {
  skill: SkillNode,
  requirement: RequirementNode,
};

function generateLayout(
  completedIds: string[], 
  onSkillClick: (s: SkillConfig) => void, 
  onReqClick: (r: RequirementConfig) => void,
  categoryFilter: string | null
) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  
  const centerX = 600;
  const centerY = 500;
  const skillRadius = 400;
  const reqBaseRadius = 180;
  
  const categoryOrder = ["combat", "outdoor", "craft", "trade", "knowledge", "service"];
  const allSkillsSorted = [...skills].sort((a, b) => 
    categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category)
  );
  const sortedSkills = categoryFilter 
    ? allSkillsSorted.filter(s => s.category === categoryFilter)
    : allSkillsSorted;
  
  sortedSkills.forEach((skill, i) => {
    const angle = (i / sortedSkills.length) * 2 * Math.PI - Math.PI / 2;
    const x = centerX + Math.cos(angle) * skillRadius;
    const y = centerY + Math.sin(angle) * skillRadius;
    const progress = computeSkillProgress(skill.id, completedIds);
    
    nodes.push({
      id: `skill-${skill.id}`,
      type: "skill",
      position: { x: x - 45, y: y - 45 },
      data: {
        skill,
        progress,
        isEarned: progress.isEarned,
        onClick: () => onSkillClick(skill),
        completedIds,
      },
    });
  });
  
  const filteredSkillIds = new Set(sortedSkills.map(s => s.id));
  
  const sharedReqs = requirements.filter(r => {
    if (!isSharedRequirement(r.id)) return false;
    const linked = getSkillsForRequirement(r.id);
    return linked.some(s => filteredSkillIds.has(s.id));
  });
  const uniqueReqs = requirements.filter(r => {
    if (isSharedRequirement(r.id)) return false;
    const linked = getSkillsForRequirement(r.id);
    return linked.some(s => filteredSkillIds.has(s.id));
  });
  
  sharedReqs.forEach((req, i) => {
    const allLinkedSkills = getSkillsForRequirement(req.id);
    const linkedSkills = allLinkedSkills.filter(s => filteredSkillIds.has(s.id));
    if (linkedSkills.length === 0) return;
    
    let avgAngle = 0;
    linkedSkills.forEach(skill => {
      const skillIdx = sortedSkills.findIndex(s => s.id === skill.id);
      avgAngle += (skillIdx / sortedSkills.length) * 2 * Math.PI - Math.PI / 2;
    });
    avgAngle /= linkedSkills.length;
    
    const radiusVariation = 80 + (i % 3) * 40;
    const angleOffset = (i * 0.3) - 0.15 * sharedReqs.length;
    const x = centerX + Math.cos(avgAngle + angleOffset) * (reqBaseRadius + radiusVariation);
    const y = centerY + Math.sin(avgAngle + angleOffset) * (reqBaseRadius + radiusVariation);
    
    const isCompleted = completedIds.includes(req.id);
    
    nodes.push({
      id: `req-${req.id}`,
      type: "requirement",
      position: { x: x - 16, y: y - 16 },
      data: {
        requirement: req,
        isCompleted,
        isShared: true,
        onClick: () => onReqClick(req),
        linkedSkills,
      },
    });
    
    linkedSkills.forEach(skill => {
      const colors = CATEGORY_COLORS[skill.category];
      edges.push({
        id: `edge-${req.id}-${skill.id}`,
        source: `req-${req.id}`,
        target: `skill-${skill.id}`,
        style: {
          stroke: isCompleted ? "#fbbf24" : "rgba(251,191,36,0.2)",
          strokeWidth: isCompleted ? 2 : 1,
        },
        animated: isCompleted,
      });
    });
  });
  
  uniqueReqs.forEach((req, i) => {
    const allLinkedSkills = getSkillsForRequirement(req.id);
    const linkedSkills = allLinkedSkills.filter(s => filteredSkillIds.has(s.id));
    if (linkedSkills.length === 0) return;
    
    const skill = linkedSkills[0];
    const skillIdx = sortedSkills.findIndex(s => s.id === skill.id);
    const baseAngle = (skillIdx / sortedSkills.length) * 2 * Math.PI - Math.PI / 2;
    
    const skillReqs = getRequirementsForSkill(skill.id).filter(r => !isSharedRequirement(r.id));
    const reqIdx = skillReqs.findIndex(r => r.id === req.id);
    const spreadAngle = 0.15;
    const offset = (reqIdx - (skillReqs.length - 1) / 2) * spreadAngle;
    
    const ringIdx = Math.floor(reqIdx / 4);
    const radius = reqBaseRadius + 120 + ringIdx * 50;
    
    const x = centerX + Math.cos(baseAngle + offset) * radius;
    const y = centerY + Math.sin(baseAngle + offset) * radius;
    
    const isCompleted = completedIds.includes(req.id);
    const colors = CATEGORY_COLORS[skill.category];
    
    nodes.push({
      id: `req-${req.id}`,
      type: "requirement",
      position: { x: x - 12, y: y - 12 },
      data: {
        requirement: req,
        isCompleted,
        isShared: false,
        onClick: () => onReqClick(req),
        linkedSkills,
      },
    });
    
    edges.push({
      id: `edge-${req.id}-${skill.id}`,
      source: `req-${req.id}`,
      target: `skill-${skill.id}`,
      style: {
        stroke: isCompleted ? colors.primary : `${colors.primary}33`,
        strokeWidth: isCompleted ? 2 : 1,
      },
      animated: isCompleted,
    });
  });
  
  return { nodes, edges };
}

const STAR_POSITIONS = Array.from({ length: 100 }).map((_, i) => ({
  width: ((i * 7) % 20) / 10 + 1,
  height: ((i * 11) % 20) / 10 + 1,
  left: ((i * 37) % 100),
  top: ((i * 53) % 100),
  opacity: ((i * 13) % 50) / 100 + 0.2,
  duration: ((i * 17) % 30) / 10 + 2,
  delay: ((i * 23) % 20) / 10,
}));

export function SkillConstellation() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<SkillConfig | null>(null);
  const [selectedReq, setSelectedReq] = useState<RequirementConfig | null>(null);
  const [highlightShared, setHighlightShared] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  
  useEffect(() => {
    setCompletedIds(loadProgress());
  }, []);
  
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
    generateLayout(completedIds, setSelectedSkill, setSelectedReq, categoryFilter),
    [completedIds, categoryFilter]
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
  
  return (
    <div className="relative w-full h-[calc(100vh-80px)] min-h-[600px] rounded-xl overflow-hidden">
      <div 
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, #1a1625 0%, #0f0d13 50%, #080608 100%)",
        }}
      />
      
      <div className="absolute inset-0 opacity-30">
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
              animation: reducedMotion ? "none" : `twinkle ${star.duration}s ease-in-out infinite`,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
      </div>
      
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-3">
        <div className="bg-stone-900/90 backdrop-blur rounded-lg px-4 py-3 border border-stone-700">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <div>
              <p className="text-sm font-medium text-white">{earnedCount}/16 Skills Earned</p>
              <p className="text-xs text-stone-400">{totalPoints} points completed</p>
            </div>
          </div>
        </div>
        
        <div className="bg-stone-900/90 backdrop-blur rounded-lg px-4 py-3 border border-stone-700 space-y-2">
          <button
            onClick={() => setHighlightShared(!highlightShared)}
            className={`flex items-center gap-2 w-full px-2 py-1.5 rounded text-sm transition-colors ${
              highlightShared ? "bg-yellow-600/30 text-yellow-300" : "text-stone-400 hover:text-stone-200"
            }`}
            data-testid="toggle-shared"
          >
            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
              highlightShared ? "border-yellow-400 bg-yellow-400" : "border-stone-500"
            }`}>
              {highlightShared && <CheckCircle2 className="w-3 h-3 text-stone-900" />}
            </div>
            <span>Highlight shared</span>
            <Share2 className="w-4 h-4 text-yellow-400 ml-auto" />
          </button>
          <button
            onClick={() => setReducedMotion(!reducedMotion)}
            className={`flex items-center gap-2 w-full px-2 py-1.5 rounded text-sm transition-colors ${
              reducedMotion ? "bg-stone-700/50 text-stone-200" : "text-stone-400 hover:text-stone-200"
            }`}
            data-testid="toggle-motion"
          >
            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
              reducedMotion ? "border-stone-400 bg-stone-400" : "border-stone-500"
            }`}>
              {reducedMotion && <CheckCircle2 className="w-3 h-3 text-stone-900" />}
            </div>
            <span>Reduce motion</span>
          </button>
        </div>
      </div>
      
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 items-end">
        <p className="text-xs text-stone-400 mr-1">Filter by category:</p>
        <div className="flex gap-2 flex-wrap justify-end max-w-xs">
          <button
            onClick={() => setCategoryFilter(null)}
            className={`px-2 py-1 rounded text-xs font-medium transition-all ${
              categoryFilter === null 
                ? "bg-stone-600 text-white" 
                : "bg-stone-800/80 text-stone-400 hover:text-white"
            }`}
            data-testid="filter-all"
          >
            All
          </button>
          {Object.entries(CATEGORY_COLORS).map(([cat, colors]) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(categoryFilter === cat ? null : cat)}
              className={`px-2 py-1 rounded text-xs font-medium capitalize transition-all border ${
                categoryFilter === cat 
                  ? "ring-2 ring-white/50" 
                  : "opacity-70 hover:opacity-100"
              }`}
              style={{ 
                backgroundColor: colors.bg, 
                color: colors.primary, 
                borderColor: colors.primary 
              }}
              data-testid={`filter-${cat}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
      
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
        className="touch-none"
        data-testid="skill-constellation"
      >
        <Background color="#ffffff10" gap={50} />
        <Controls className="bg-stone-900/90 border-stone-700 rounded-lg" />
        <MiniMap 
          className="bg-stone-900/90 border-stone-700 rounded-lg"
          nodeColor={(node) => {
            if (node.type === "skill") {
              const skill = (node.data as any).skill as SkillConfig;
              return CATEGORY_COLORS[skill.category].primary;
            }
            return "#57534e";
          }}
        />
      </ReactFlow>
      
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute top-0 right-0 h-full w-full sm:w-[400px] bg-stone-900/98 backdrop-blur-lg border-l border-stone-700 z-30 overflow-y-auto"
            data-testid="skill-panel"
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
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
                    <div className="text-center mb-8">
                      <div
                        className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center border-4 relative"
                        style={{
                          backgroundColor: progress.isEarned ? colors.primary : "#1c1917",
                          borderColor: colors.primary,
                          boxShadow: progress.isEarned ? `0 0 40px ${colors.glow}` : `0 0 20px ${colors.glow}`,
                        }}
                      >
                        {progress.isEarned ? (
                          <Star className="w-10 h-10 text-white fill-white" />
                        ) : (
                          <span className="text-2xl font-bold" style={{ color: colors.primary }}>
                            {progress.current}
                          </span>
                        )}
                      </div>
                      
                      <h2 className="text-2xl font-bold text-white mb-2">{selectedSkill.name}</h2>
                      <Badge style={{ backgroundColor: colors.bg, color: colors.primary }} className="capitalize">
                        {selectedSkill.category}
                      </Badge>
                      
                      <p className="text-stone-400 text-sm mt-4">{selectedSkill.description}</p>
                      
                      <div className="mt-6">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-stone-400">Progress</span>
                          <span className="font-medium" style={{ color: progress.isEarned ? colors.primary : "white" }}>
                            {progress.current} / {progress.target} points
                          </span>
                        </div>
                        <div className="h-3 bg-stone-800 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ backgroundColor: colors.primary }}
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, (progress.current / progress.target) * 100)}%` }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                        {progress.isEarned && (
                          <p className="text-center mt-3 text-sm font-medium" style={{ color: colors.primary }}>
                            <Star className="inline w-4 h-4 mr-1 fill-current" />
                            Skill Earned!
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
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
                            className={`p-4 rounded-lg border cursor-pointer transition-all hover:scale-[1.02] ${
                              isCompleted
                                ? shared ? "bg-yellow-900/20 border-yellow-600/50" : "bg-green-900/20 border-green-600/50"
                                : "bg-stone-800/50 border-stone-700 hover:border-stone-600"
                            }`}
                            onClick={() => toggleRequirement(req.id)}
                            data-testid={`panel-req-${req.id}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="mt-0.5">
                                {isCompleted ? (
                                  <CheckCircle2 className={`w-5 h-5 ${shared ? "text-yellow-400" : "text-green-400"}`} />
                                ) : (
                                  <Circle className="w-5 h-5 text-stone-500" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className={`font-medium ${isCompleted ? (shared ? "text-yellow-200" : "text-green-200") : "text-white"}`}>
                                    {req.title}
                                  </span>
                                  {shared && (
                                    <Badge variant="outline" className="text-xs border-yellow-600 text-yellow-400">
                                      <Share2 className="w-3 h-3 mr-1" />
                                      Shared
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-xs text-stone-500 mt-1">{req.category}</p>
                                {shared && otherSkills.length > 0 && (
                                  <p className="text-xs text-yellow-600/80 mt-1">
                                    Also credits: {otherSkills.map(s => s.shortName).join(", ")}
                                  </p>
                                )}
                              </div>
                              <Badge variant="outline" className="flex-shrink-0">
                                {req.points} pt{req.points > 1 ? "s" : ""}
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
      
      <AnimatePresence>
        {selectedReq && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute bottom-0 left-0 right-0 bg-stone-900/98 backdrop-blur-lg border-t border-stone-700 z-30 rounded-t-2xl max-h-[70vh] overflow-y-auto"
            data-testid="req-panel"
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {completedIds.includes(selectedReq.id) ? (
                    <CheckCircle2 className={`w-8 h-8 ${isSharedRequirement(selectedReq.id) ? "text-yellow-400" : "text-green-400"}`} />
                  ) : (
                    <Circle className="w-8 h-8 text-stone-500" />
                  )}
                  <div>
                    <h2 className="text-xl font-bold text-white">{selectedReq.title}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{selectedReq.points} points</Badge>
                      <Badge variant="outline">{selectedReq.category}</Badge>
                      {isSharedRequirement(selectedReq.id) && (
                        <Badge variant="outline" className="border-yellow-600 text-yellow-400">
                          <Share2 className="w-3 h-3 mr-1" />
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
              
              {selectedReq.description && (
                <p className="text-stone-400 mb-4">{selectedReq.description}</p>
              )}
              
              <div className="mb-6">
                <h3 className="text-sm font-medium text-stone-300 mb-3">Credits these skills:</h3>
                <div className="flex flex-wrap gap-2">
                  {getSkillsForRequirement(selectedReq.id).map(skill => {
                    const colors = CATEGORY_COLORS[skill.category];
                    const progress = computeSkillProgress(skill.id, completedIds);
                    return (
                      <div
                        key={skill.id}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer hover:scale-105 transition-all"
                        style={{ 
                          backgroundColor: colors.bg, 
                          borderColor: colors.primary,
                        }}
                        onClick={() => {
                          setSelectedReq(null);
                          setSelectedSkill(skill);
                        }}
                      >
                        {progress.isEarned && <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />}
                        <span style={{ color: colors.primary }} className="font-medium">{skill.shortName}</span>
                        <span className="text-xs text-stone-400">{progress.current}/{progress.target}</span>
                        <ChevronRight className="w-4 h-4 text-stone-500" />
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <Button
                className="w-full"
                size="lg"
                variant={completedIds.includes(selectedReq.id) ? "destructive" : "default"}
                onClick={() => {
                  toggleRequirement(selectedReq.id);
                }}
                data-testid="toggle-req-btn"
              >
                {completedIds.includes(selectedReq.id) ? (
                  <>
                    <X className="w-5 h-5 mr-2" />
                    Mark Incomplete
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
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
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}
