import { useState, useCallback, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  Handle,
  Position,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, Check, Trophy, Share2, Search, Filter, 
  ChevronRight, Star, Loader2, RotateCcw 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  skills,
  requirements,
  skillRequirementMappings,
  CATEGORY_COLORS,
  getSkillsForRequirement,
  getRequirementsForSkill,
  isSharedRequirement,
  computeSkillProgress,
  getAllAffectedSkills,
  type SkillWebSkill,
  type SkillWebRequirement,
} from "@/data/skillWebData";

interface SkillNodeData {
  skill: SkillWebSkill;
  progress: { current: number; target: number; isEarned: boolean };
  [key: string]: unknown;
}

interface RequirementNodeData {
  requirement: SkillWebRequirement;
  isCompleted: boolean;
  isShared: boolean;
  linkedSkillCount: number;
  [key: string]: unknown;
}

function SkillNode({ data, selected }: { data: SkillNodeData; selected: boolean }) {
  const { skill, progress } = data;
  const progressPercent = Math.min(100, (progress.current / progress.target) * 100);
  
  return (
    <div
      data-testid={`skill-node-${skill.id}`}
      className={`px-6 py-4 rounded-xl border-2 cursor-pointer transition-all ${
        progress.isEarned
          ? "bg-gradient-to-br from-green-600 to-green-800 border-green-400 shadow-[0_0_25px_rgba(34,197,94,0.5)]"
          : "bg-gradient-to-br from-amber-700 to-amber-900 border-amber-500"
      } ${selected ? "ring-4 ring-white/50" : ""}`}
      style={{ minWidth: 160 }}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <div className="text-center">
        {progress.isEarned && <Trophy className="w-6 h-6 text-yellow-300 mx-auto mb-1" />}
        <div className="text-white font-bold text-lg">{skill.name}</div>
        <div className={`text-sm font-medium ${progress.isEarned ? "text-green-200" : "text-amber-200"}`}>
          {progress.current}/{progress.target} pts
        </div>
        <div className="mt-2 h-2 bg-black/30 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all ${progress.isEarned ? "bg-green-400" : "bg-amber-400"}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </div>
  );
}

function RequirementNode({ data, selected }: { data: RequirementNodeData; selected: boolean }) {
  const { requirement, isCompleted, isShared } = data;
  const colors = CATEGORY_COLORS[requirement.category] || CATEGORY_COLORS.knowledge;
  
  return (
    <div
      data-testid={`req-node-${requirement.id}`}
      className={`px-4 py-3 rounded-lg border-2 cursor-pointer transition-all ${
        selected ? "ring-4 ring-white/50" : ""
      }`}
      style={{ 
        backgroundColor: isCompleted ? "#166534" : colors.bg,
        borderColor: isCompleted ? "#22c55e" : colors.border,
        boxShadow: isCompleted ? "0 0 15px rgba(34,197,94,0.4)" : undefined,
        minWidth: 140
      }}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <div className="text-center">
        <div className="flex items-center justify-center gap-1 mb-1">
          {isCompleted && <Check className="w-4 h-4 text-green-300" />}
          {isShared && <Share2 className="w-3 h-3 text-purple-300" />}
        </div>
        <div className="text-white text-sm font-medium leading-tight">{requirement.title}</div>
        <div className="text-white/80 text-xs mt-1">{requirement.points} pts</div>
      </div>
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </div>
  );
}

const nodeTypes = {
  skill: SkillNode,
  requirement: RequirementNode,
};

interface SidePanelProps {
  type: "skill" | "requirement";
  data: SkillWebSkill | SkillWebRequirement;
  completedIds: string[];
  onToggleComplete: (reqId: string) => void;
  onClose: () => void;
}

function SidePanel({ type, data, completedIds, onToggleComplete, onClose }: SidePanelProps) {
  if (type === "skill") {
    const skill = data as SkillWebSkill;
    const progress = computeSkillProgress(skill.id, completedIds);
    const linkedReqIds = getRequirementsForSkill(skill.id);
    const linkedReqs = requirements.filter(r => linkedReqIds.includes(r.id));
    
    return (
      <motion.div
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        className="absolute right-0 top-0 bottom-0 w-96 bg-stone-900 border-l border-stone-700 overflow-y-auto z-50"
      >
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">{skill.name}</h2>
              {progress.isEarned && (
                <Badge className="bg-green-600 mt-2">
                  <Trophy className="w-3 h-3 mr-1" /> Earned!
                </Badge>
              )}
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          
          {skill.description && (
            <p className="text-stone-400 mb-6">{skill.description}</p>
          )}
          
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-stone-400">Progress</span>
              <span className={progress.isEarned ? "text-green-400" : "text-amber-400"}>
                {progress.current}/{progress.target} pts
              </span>
            </div>
            <div className="h-3 bg-stone-800 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all ${progress.isEarned ? "bg-green-500" : "bg-amber-500"}`}
                style={{ width: `${Math.min(100, (progress.current / progress.target) * 100)}%` }}
              />
            </div>
          </div>
          
          <h3 className="text-lg font-bold text-white mb-4">Requirements</h3>
          <div className="space-y-2">
            {linkedReqs.map(req => {
              const isCompleted = completedIds.includes(req.id);
              const shared = isSharedRequirement(req.id);
              const colors = CATEGORY_COLORS[req.category];
              
              return (
                <div
                  key={req.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    isCompleted 
                      ? "bg-green-900/50 border-green-700" 
                      : "bg-stone-800 border-stone-700 hover:border-stone-600"
                  }`}
                  onClick={() => onToggleComplete(req.id)}
                  data-testid={`panel-req-${req.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      isCompleted ? "bg-green-600 border-green-400" : "border-stone-500"
                    }`}>
                      {isCompleted && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-white text-sm">{req.title}</span>
                        {shared && (
                          <Badge variant="outline" className="text-[10px] px-1 py-0 border-purple-500 text-purple-400">
                            <Share2 className="w-2 h-2 mr-0.5" /> Shared
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span 
                          className="text-xs px-2 py-0.5 rounded"
                          style={{ backgroundColor: colors.bg, color: colors.text }}
                        >
                          {req.category}
                        </span>
                        <span className="text-xs text-stone-500">{req.points} pts</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    );
  }
  
  const req = data as SkillWebRequirement;
  const isCompleted = completedIds.includes(req.id);
  const affectedSkills = getAllAffectedSkills(req.id);
  const colors = CATEGORY_COLORS[req.category];
  
  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      className="absolute right-0 top-0 bottom-0 w-96 bg-stone-900 border-l border-stone-700 overflow-y-auto z-50"
    >
      <div className="p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">{req.title}</h2>
            <div className="flex items-center gap-2 mt-2">
              <span 
                className="text-xs px-2 py-0.5 rounded font-medium"
                style={{ backgroundColor: colors.bg, color: colors.text }}
              >
                {req.category}
              </span>
              <span className="text-amber-400 font-bold">{req.points} pts</span>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        {req.notes && (
          <p className="text-stone-400 text-sm mb-6">{req.notes}</p>
        )}
        
        <Button
          className={`w-full mb-6 ${isCompleted ? "bg-green-600 hover:bg-green-700" : "bg-amber-600 hover:bg-amber-700"}`}
          onClick={() => onToggleComplete(req.id)}
          data-testid={`toggle-complete-${req.id}`}
        >
          {isCompleted ? (
            <>
              <Check className="w-4 h-4 mr-2" /> Completed - Click to Unmark
            </>
          ) : (
            <>
              <Star className="w-4 h-4 mr-2" /> Mark as Completed
            </>
          )}
        </Button>
        
        {affectedSkills.length > 1 && (
          <div className="bg-purple-900/30 border border-purple-700 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-purple-300 mb-2">
              <Share2 className="w-4 h-4" />
              <span className="font-medium">Shared Requirement</span>
            </div>
            <p className="text-sm text-purple-200">
              Completing this credits multiple skills!
            </p>
          </div>
        )}
        
        <h3 className="text-lg font-bold text-white mb-4">Credits These Skills</h3>
        <div className="space-y-2">
          {affectedSkills.map(skill => {
            const progress = computeSkillProgress(skill.id, completedIds);
            return (
              <div
                key={skill.id}
                className="p-3 rounded-lg bg-stone-800 border border-stone-700"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">{skill.name}</span>
                  {progress.isEarned && <Trophy className="w-4 h-4 text-yellow-400" />}
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-stone-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${progress.isEarned ? "bg-green-500" : "bg-amber-500"}`}
                      style={{ width: `${Math.min(100, (progress.current / progress.target) * 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-stone-400">
                    {progress.current}/{progress.target}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

export function SkillWeb() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [showOnlyIncomplete, setShowOnlyIncomplete] = useState(false);
  const [highlightShared, setHighlightShared] = useState(false);
  const [selectedNode, setSelectedNode] = useState<{ type: "skill" | "requirement"; id: string } | null>(null);
  
  const { data: completedIds = [], isLoading } = useQuery<string[]>({
    queryKey: ["skill-web-progress", user?.id],
    queryFn: async () => {
      const res = await fetch("/api/skill-web-progress", { credentials: "include" });
      if (!res.ok) return [];
      const data = await res.json();
      return data.completedRequirementIds || [];
    },
    enabled: !!user
  });
  
  const updateProgressMutation = useMutation({
    mutationFn: async (newCompletedIds: string[]) => {
      const res = await fetch("/api/skill-web-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ completedRequirementIds: newCompletedIds })
      });
      if (!res.ok) throw new Error("Failed to save");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["skill-web-progress"] });
    }
  });
  
  const toggleComplete = useCallback((reqId: string) => {
    const newIds = completedIds.includes(reqId)
      ? completedIds.filter(id => id !== reqId)
      : [...completedIds, reqId];
    updateProgressMutation.mutate(newIds);
  }, [completedIds, updateProgressMutation]);
  
  const resetProgress = useCallback(() => {
    if (confirm("Reset all progress? This cannot be undone.")) {
      updateProgressMutation.mutate([]);
    }
  }, [updateProgressMutation]);
  
  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];
    
    const skillSpacing = 280;
    const reqSpacing = 160;
    const startY = 80;
    const reqY = 280;
    
    const filteredSkills = skills.filter(s => {
      if (showOnlyIncomplete) {
        const prog = computeSkillProgress(s.id, completedIds);
        if (prog.isEarned) return false;
      }
      if (searchTerm) {
        return s.name.toLowerCase().includes(searchTerm.toLowerCase());
      }
      return true;
    });
    
    filteredSkills.forEach((skill, idx) => {
      const progress = computeSkillProgress(skill.id, completedIds);
      nodes.push({
        id: `skill-${skill.id}`,
        type: "skill",
        position: { x: idx * skillSpacing + 100, y: startY },
        data: { skill, progress } as SkillNodeData,
      });
    });
    
    const placedReqs = new Set<string>();
    let reqIdx = 0;
    
    filteredSkills.forEach((skill) => {
      const linkedReqIds = getRequirementsForSkill(skill.id);
      
      linkedReqIds.forEach(reqId => {
        if (placedReqs.has(reqId)) {
          edges.push({
            id: `edge-${skill.id}-${reqId}`,
            source: `skill-${skill.id}`,
            target: `req-${reqId}`,
            type: "smoothstep",
            markerEnd: { type: MarkerType.ArrowClosed, color: "#78716c" },
            style: { stroke: "#78716c", strokeWidth: 2 },
          });
          return;
        }
        
        const req = requirements.find(r => r.id === reqId);
        if (!req) return;
        
        if (categoryFilter && req.category !== categoryFilter) return;
        if (searchTerm && !req.title.toLowerCase().includes(searchTerm.toLowerCase())) return;
        
        const shared = isSharedRequirement(reqId);
        const isCompleted = completedIds.includes(reqId);
        
        nodes.push({
          id: `req-${reqId}`,
          type: "requirement",
          position: { x: reqIdx * reqSpacing + 50, y: reqY + (reqIdx % 3) * 80 },
          data: { 
            requirement: req, 
            isCompleted, 
            isShared: shared,
            linkedSkillCount: getSkillsForRequirement(reqId).length
          } as RequirementNodeData,
        });
        
        edges.push({
          id: `edge-${skill.id}-${reqId}`,
          source: `skill-${skill.id}`,
          target: `req-${reqId}`,
          type: "smoothstep",
          markerEnd: { type: MarkerType.ArrowClosed, color: shared ? "#a855f7" : "#78716c" },
          style: { 
            stroke: shared && highlightShared ? "#a855f7" : "#78716c", 
            strokeWidth: shared && highlightShared ? 3 : 2 
          },
        });
        
        placedReqs.add(reqId);
        reqIdx++;
      });
    });
    
    return { nodes, edges };
  }, [completedIds, searchTerm, categoryFilter, showOnlyIncomplete, highlightShared]);
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  
  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);
  
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.id.startsWith("skill-")) {
      setSelectedNode({ type: "skill", id: node.id.replace("skill-", "") });
    } else if (node.id.startsWith("req-")) {
      setSelectedNode({ type: "requirement", id: node.id.replace("req-", "") });
    }
  }, []);
  
  const selectedData = useMemo(() => {
    if (!selectedNode) return null;
    if (selectedNode.type === "skill") {
      return skills.find(s => s.id === selectedNode.id);
    }
    return requirements.find(r => r.id === selectedNode.id);
  }, [selectedNode]);
  
  const earnedCount = skills.filter(s => computeSkillProgress(s.id, completedIds).isEarned).length;
  
  if (isLoading) {
    return (
      <div className="h-[700px] flex items-center justify-center bg-stone-900 rounded-xl">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }
  
  return (
    <div className="relative h-[750px] bg-stone-950 rounded-xl border border-stone-700 overflow-hidden">
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center gap-4 bg-stone-900/90 p-3 rounded-lg border border-stone-700">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
          <Input
            placeholder="Search skills & requirements..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-10 bg-stone-800 border-stone-600"
            data-testid="input-search"
          />
        </div>
        
        <select
          value={categoryFilter || ""}
          onChange={e => setCategoryFilter(e.target.value || null)}
          className="px-3 py-2 bg-stone-800 border border-stone-600 rounded-lg text-white text-sm"
          data-testid="select-category"
        >
          <option value="">All Categories</option>
          {Object.keys(CATEGORY_COLORS).map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        
        <Button
          variant={showOnlyIncomplete ? "default" : "outline"}
          size="sm"
          onClick={() => setShowOnlyIncomplete(!showOnlyIncomplete)}
          className={showOnlyIncomplete ? "bg-amber-600" : ""}
          data-testid="button-incomplete-filter"
        >
          <Filter className="w-4 h-4 mr-1" /> Not Earned
        </Button>
        
        <Button
          variant={highlightShared ? "default" : "outline"}
          size="sm"
          onClick={() => setHighlightShared(!highlightShared)}
          className={highlightShared ? "bg-purple-600" : ""}
          data-testid="button-shared-filter"
        >
          <Share2 className="w-4 h-4 mr-1" /> Shared
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={resetProgress}
          className="text-red-400 border-red-800 hover:bg-red-900/30"
          data-testid="button-reset"
        >
          <RotateCcw className="w-4 h-4 mr-1" /> Reset
        </Button>
        
        <div className="flex items-center gap-2 text-sm">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <span className="text-white font-bold">{earnedCount}/{skills.length}</span>
          <span className="text-stone-400">Skills Earned</span>
        </div>
      </div>
      
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={2}
        className="bg-stone-950"
      >
        <Background color="#44403c" gap={20} />
        <Controls className="bg-stone-800 border-stone-600" />
        <MiniMap 
          nodeColor={(node) => {
            if (node.type === "skill") {
              const d = node.data as SkillNodeData;
              return d.progress.isEarned ? "#22c55e" : "#d97706";
            }
            const d = node.data as RequirementNodeData;
            return d.isCompleted ? "#22c55e" : CATEGORY_COLORS[d.requirement.category]?.bg || "#6b7280";
          }}
          className="bg-stone-900 border-stone-700"
        />
      </ReactFlow>
      
      <AnimatePresence>
        {selectedNode && selectedData && (
          <SidePanel
            type={selectedNode.type}
            data={selectedData}
            completedIds={completedIds}
            onToggleComplete={toggleComplete}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
