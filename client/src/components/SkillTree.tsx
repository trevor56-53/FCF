import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, CheckCircle, ZoomIn, ZoomOut, Move, X, ChevronRight, Star, Users, Crosshair, Target, Utensils, Hammer, Book, Scroll, Music } from "lucide-react";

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

interface SkillNode {
  id: string;
  name: string;
  shortName: string;
  icon: React.ReactNode;
  link: string;
  category: "combat" | "craft" | "wisdom" | "survival";
  totalPoints: number;
  requirements: SimpleReq[];
  x: number;
  y: number;
  connections: string[];
}

const mapReqs = (reqs: { id: string; title: string; points: number }[]): SimpleReq[] => 
  reqs.map(r => ({ id: r.id, title: r.title, points: r.points }));

const SKILLS: SkillNode[] = [
  { id: "tribesman", name: "Frontier Tribesman", shortName: "Tribesman", icon: <Users className="w-5 h-5" />, link: "/tribesman-trail", category: "wisdom", totalPoints: 15, requirements: mapReqs(tribesmanRequirements), x: 600, y: 400, connections: ["rifleman", "archer", "cook", "carpenter"] },
  { id: "rifleman", name: "Frontier Rifleman", shortName: "Rifleman", icon: <Crosshair className="w-5 h-5" />, link: "/rifleman-trail", category: "combat", totalPoints: 15, requirements: mapReqs(riflemanRequirements), x: 300, y: 200, connections: ["tribesman", "archer"] },
  { id: "archer", name: "Frontier Archer", shortName: "Archer", icon: <Target className="w-5 h-5" />, link: "/archer-trail", category: "combat", totalPoints: 15, requirements: mapReqs(archerRequirements), x: 900, y: 200, connections: ["tribesman", "rifleman"] },
  { id: "cook", name: "Frontier Cook", shortName: "Cook", icon: <Utensils className="w-5 h-5" />, link: "/cook-trail", category: "craft", totalPoints: 15, requirements: mapReqs(cookRequirements), x: 300, y: 600, connections: ["tribesman", "carpenter"] },
  { id: "carpenter", name: "Frontier Carpenter", shortName: "Carpenter", icon: <Hammer className="w-5 h-5" />, link: "/carpenter-trail", category: "craft", totalPoints: 15, requirements: mapReqs(carpenterRequirements), x: 900, y: 600, connections: ["tribesman", "cook"] },
  { id: "preacher", name: "Frontier Preacher", shortName: "Preacher", icon: <Book className="w-5 h-5" />, link: "/preacher-trail", category: "wisdom", totalPoints: 15, requirements: mapReqs(preacherRequirements), x: 150, y: 400, connections: ["rifleman", "cook", "musician"] },
  { id: "scrivener", name: "Frontier Scrivener", shortName: "Scrivener", icon: <Scroll className="w-5 h-5" />, link: "/scrivener-trail", category: "wisdom", totalPoints: 15, requirements: mapReqs(scrivenerRequirements), x: 1050, y: 400, connections: ["archer", "carpenter", "musician"] },
  { id: "musician", name: "Frontier Musician", shortName: "Musician", icon: <Music className="w-5 h-5" />, link: "/musician-trail", category: "wisdom", totalPoints: 15, requirements: mapReqs(musicianRequirements), x: 600, y: 700, connections: ["preacher", "scrivener"] },
];

const CATEGORY_COLORS = {
  combat: { bg: "#7f1d1d", border: "#ef4444", glow: "rgba(239, 68, 68, 0.5)", text: "#fca5a5" },
  craft: { bg: "#7c2d12", border: "#f97316", glow: "rgba(249, 115, 22, 0.5)", text: "#fdba74" },
  wisdom: { bg: "#1e3a8a", border: "#3b82f6", glow: "rgba(59, 130, 246, 0.5)", text: "#93c5fd" },
  survival: { bg: "#14532d", border: "#22c55e", glow: "rgba(34, 197, 94, 0.5)", text: "#86efac" },
};

export default function SkillTree() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 0.8 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedSkill, setSelectedSkill] = useState<SkillNode | null>(null);
  const [lastTouchDist, setLastTouchDist] = useState(0);

  const { data: skillProgress = {} } = useQuery<Record<string, Record<string, string>>>({
    queryKey: ["skill-progress", user?.id],
    queryFn: async () => {
      const res = await fetch("/api/skill-progress", { credentials: "include" });
      if (!res.ok) return {};
      return res.json();
    },
    enabled: !!user
  });

  const getReqStatus = (skillId: string, reqId: string): "not_started" | "in_progress" | "completed" => {
    const progress = skillProgress[`${skillId}-trail`] || {};
    return (progress[reqId] as "not_started" | "in_progress" | "completed") || "not_started";
  };

  const getSkillCompletion = (skillId: string) => {
    const skill = SKILLS.find(s => s.id === skillId);
    if (!skill) return { completed: 0, total: 0, isComplete: false, earnedPoints: 0 };
    const progress = skillProgress[`${skillId}-trail`] || {};
    let earned = 0, completed = 0;
    skill.requirements.forEach(r => {
      if (progress[r.id] === "completed") { completed++; earned += r.points; }
    });
    return { completed, total: skill.requirements.length, isComplete: completed === skill.requirements.length, earnedPoints: earned };
  };

  useEffect(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setTransform({ x: rect.width / 2 - 600, y: rect.height / 2 - 400, scale: 0.7 });
    }
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === containerRef.current || (e.target as HTMLElement).closest('.canvas-bg')) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setTransform(t => ({ ...t, x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }));
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      setLastTouchDist(dist);
    } else if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX - transform.x, y: e.touches[0].clientY - transform.y });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastTouchDist > 0) {
      const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      const delta = (dist - lastTouchDist) * 0.005;
      setTransform(t => ({ ...t, scale: Math.min(2, Math.max(0.3, t.scale + delta)) }));
      setLastTouchDist(dist);
    } else if (isDragging && e.touches.length === 1) {
      setTransform(t => ({ ...t, x: e.touches[0].clientX - dragStart.x, y: e.touches[0].clientY - dragStart.y }));
    }
  };

  const handleTouchEnd = () => { setIsDragging(false); setLastTouchDist(0); };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY * -0.001;
    setTransform(t => ({ ...t, scale: Math.min(2, Math.max(0.3, t.scale + delta)) }));
  };

  const zoom = (dir: number) => setTransform(t => ({ ...t, scale: Math.min(2, Math.max(0.3, t.scale + dir * 0.2)) }));
  const resetView = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setTransform({ x: rect.width / 2 - 600, y: rect.height / 2 - 400, scale: 0.7 });
    }
  };

  const renderConnections = () => {
    const lines: React.ReactElement[] = [];
    const drawn = new Set<string>();
    
    SKILLS.forEach(skill => {
      skill.connections.forEach(connId => {
        const key = [skill.id, connId].sort().join("-");
        if (drawn.has(key)) return;
        drawn.add(key);
        
        const target = SKILLS.find(s => s.id === connId);
        if (!target) return;
        
        const skillComplete = getSkillCompletion(skill.id).isComplete;
        const targetComplete = getSkillCompletion(connId).isComplete;
        const bothComplete = skillComplete && targetComplete;
        
        lines.push(
          <line
            key={key}
            x1={skill.x}
            y1={skill.y}
            x2={target.x}
            y2={target.y}
            stroke={bothComplete ? "#22c55e" : "#374151"}
            strokeWidth={bothComplete ? 4 : 2}
            strokeOpacity={bothComplete ? 0.8 : 0.4}
            strokeDasharray={bothComplete ? "0" : "8,4"}
          />
        );
      });
    });
    return lines;
  };

  const renderRequirementNodes = (skill: SkillNode) => {
    const nodes: React.ReactElement[] = [];
    const reqCount = skill.requirements.length;
    const radius = 100;
    
    skill.requirements.forEach((req, i) => {
      const angle = (i / reqCount) * Math.PI * 2 - Math.PI / 2;
      const rx = skill.x + Math.cos(angle) * radius;
      const ry = skill.y + Math.sin(angle) * radius;
      const status = getReqStatus(skill.id, req.id);
      const isComplete = status === "completed";
      const isInProgress = status === "in_progress";
      
      nodes.push(
        <line
          key={`line-${skill.id}-${req.id}`}
          x1={skill.x}
          y1={skill.y}
          x2={rx}
          y2={ry}
          stroke={isComplete ? "#22c55e" : isInProgress ? "#f59e0b" : "#6b7280"}
          strokeWidth={isComplete ? 2 : 1}
          strokeOpacity={0.6}
        />
      );
      
      nodes.push(
        <g key={`node-${skill.id}-${req.id}`} onClick={() => navigate(skill.link)} style={{ cursor: "pointer" }}>
          <circle
            cx={rx}
            cy={ry}
            r={16}
            fill={isComplete ? "#22c55e" : isInProgress ? "#f59e0b" : "#374151"}
            stroke={isComplete ? "#86efac" : isInProgress ? "#fcd34d" : "#6b7280"}
            strokeWidth={2}
          />
          {isComplete ? (
            <path d={`M${rx-5} ${ry} l3 3 l6 -6`} stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <text x={rx} y={ry + 4} textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">{i + 1}</text>
          )}
          <title>{req.title} ({req.points} pts) - {status.replace("_", " ")}</title>
        </g>
      );
    });
    
    return nodes;
  };

  return (
    <div className="relative w-full h-[600px] bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950 rounded-xl border border-stone-800 overflow-hidden touch-none select-none">
      <div
        ref={containerRef}
        className="absolute inset-0 cursor-grab active:cursor-grabbing canvas-bg"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        <svg
          className="absolute"
          style={{
            width: 1200,
            height: 800,
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transformOrigin: "0 0",
          }}
        >
          <defs>
            <pattern id="grid-pattern" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#ffffff08" strokeWidth="1" />
            </pattern>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          
          <rect width="1200" height="800" fill="url(#grid-pattern)" />
          
          {renderConnections()}
          
          {selectedSkill && renderRequirementNodes(selectedSkill)}
          
          {SKILLS.map(skill => {
            const completion = getSkillCompletion(skill.id);
            const colors = CATEGORY_COLORS[skill.category];
            const isSelected = selectedSkill?.id === skill.id;
            
            return (
              <g key={skill.id} onClick={() => setSelectedSkill(isSelected ? null : skill)} style={{ cursor: "pointer" }} data-testid={`skill-node-${skill.id}`}>
                {completion.isComplete && (
                  <circle cx={skill.x} cy={skill.y} r={50} fill="none" stroke="#22c55e" strokeWidth="3" opacity="0.5" filter="url(#glow)">
                    <animate attributeName="r" values="45;55;45" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.3;0.6;0.3" dur="2s" repeatCount="indefinite" />
                  </circle>
                )}
                
                <circle
                  cx={skill.x}
                  cy={skill.y}
                  r={40}
                  fill={colors.bg}
                  stroke={isSelected ? "#fbbf24" : completion.isComplete ? "#22c55e" : colors.border}
                  strokeWidth={isSelected ? 4 : 3}
                />
                
                <foreignObject x={skill.x - 12} y={skill.y - 12} width="24" height="24">
                  <div className={`w-6 h-6 flex items-center justify-center`} style={{ color: completion.isComplete ? "#86efac" : colors.text }}>
                    {skill.icon}
                  </div>
                </foreignObject>
                
                <text x={skill.x} y={skill.y + 58} textAnchor="middle" fill="#d1d5db" fontSize="12" fontWeight="600">{skill.shortName}</text>
                <text x={skill.x} y={skill.y + 72} textAnchor="middle" fill="#9ca3af" fontSize="10">{completion.earnedPoints}/{skill.totalPoints} pts</text>
                
                {completion.isComplete && (
                  <g>
                    <circle cx={skill.x + 28} cy={skill.y - 28} r={12} fill="#22c55e" stroke="#14532d" strokeWidth="2" />
                    <path d={`M${skill.x + 23} ${skill.y - 28} l3 3 l7 -7`} stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="absolute top-4 left-4 bg-stone-900/95 backdrop-blur-sm rounded-lg p-3 border border-stone-700 z-20">
        <h4 className="text-xs font-bold text-stone-400 uppercase mb-2">Legend</h4>
        <div className="space-y-1 text-[10px]">
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{background: CATEGORY_COLORS.combat.bg, border: `1px solid ${CATEGORY_COLORS.combat.border}`}} /><span style={{color: CATEGORY_COLORS.combat.text}}>Combat</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{background: CATEGORY_COLORS.craft.bg, border: `1px solid ${CATEGORY_COLORS.craft.border}`}} /><span style={{color: CATEGORY_COLORS.craft.text}}>Craft</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{background: CATEGORY_COLORS.wisdom.bg, border: `1px solid ${CATEGORY_COLORS.wisdom.border}`}} /><span style={{color: CATEGORY_COLORS.wisdom.text}}>Wisdom</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{background: CATEGORY_COLORS.survival.bg, border: `1px solid ${CATEGORY_COLORS.survival.border}`}} /><span style={{color: CATEGORY_COLORS.survival.text}}>Survival</span></div>
        </div>
        <div className="mt-2 pt-2 border-t border-stone-700 text-[10px] text-stone-500">
          <p>Drag to pan • Scroll/pinch to zoom</p>
          <p>Tap skill to see requirements</p>
        </div>
      </div>

      <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
        <button onClick={() => zoom(1)} className="w-10 h-10 bg-stone-800 hover:bg-stone-700 rounded-lg flex items-center justify-center border border-stone-600 text-stone-300" data-testid="button-zoom-in">
          <ZoomIn className="w-5 h-5" />
        </button>
        <button onClick={() => zoom(-1)} className="w-10 h-10 bg-stone-800 hover:bg-stone-700 rounded-lg flex items-center justify-center border border-stone-600 text-stone-300" data-testid="button-zoom-out">
          <ZoomOut className="w-5 h-5" />
        </button>
        <button onClick={resetView} className="w-10 h-10 bg-stone-800 hover:bg-stone-700 rounded-lg flex items-center justify-center border border-stone-600 text-stone-300" data-testid="button-reset-view">
          <Move className="w-5 h-5" />
        </button>
      </div>

      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-4 left-4 right-4 mx-auto max-w-md bg-stone-900/95 backdrop-blur-sm rounded-xl border border-stone-700 p-4 z-30"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: CATEGORY_COLORS[selectedSkill.category].bg, border: `2px solid ${CATEGORY_COLORS[selectedSkill.category].border}` }}>
                  <span style={{ color: CATEGORY_COLORS[selectedSkill.category].text }}>{selectedSkill.icon}</span>
                </div>
                <div>
                  <h3 className="font-bold text-white">{selectedSkill.name}</h3>
                  <p className="text-xs text-stone-400">{getSkillCompletion(selectedSkill.id).earnedPoints}/{selectedSkill.totalPoints} points earned</p>
                </div>
              </div>
              <button onClick={() => setSelectedSkill(null)} className="p-1 hover:bg-stone-700 rounded" data-testid="button-close-skill-panel">
                <X className="w-5 h-5 text-stone-400" />
              </button>
            </div>
            
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-stone-400">Progress</span>
                <span className={getSkillCompletion(selectedSkill.id).isComplete ? "text-green-400" : "text-amber-400"}>
                  {getSkillCompletion(selectedSkill.id).completed}/{selectedSkill.requirements.length} complete
                </span>
              </div>
              <div className="h-2 bg-stone-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all ${getSkillCompletion(selectedSkill.id).isComplete ? "bg-green-500" : "bg-amber-500"}`}
                  style={{ width: `${(getSkillCompletion(selectedSkill.id).earnedPoints / selectedSkill.totalPoints) * 100}%` }}
                />
              </div>
            </div>
            
            <button
              onClick={() => navigate(selectedSkill.link)}
              className="w-full bg-amber-600 hover:bg-amber-500 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              data-testid="button-open-trail"
            >
              {getSkillCompletion(selectedSkill.id).earnedPoints > 0 ? "Continue" : "Start"} Trail
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {!user && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-amber-900/30 text-amber-500 px-4 py-2 rounded-full border border-amber-900/50 text-sm flex items-center gap-2 z-20">
          <Lock className="w-4 h-4" />
          <span>Login to track your progress</span>
        </div>
      )}
    </div>
  );
}
