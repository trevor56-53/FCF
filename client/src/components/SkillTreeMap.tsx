import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { ZoomIn, ZoomOut, Move, RotateCcw, CheckCircle2, Circle, Loader2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

import { tribesmanRequirements } from "@/data/frontierTribesman";
import { riflemanRequirements } from "@/data/frontierRifleman";
import { scrivenerRequirements } from "@/data/frontierScrivener";
import { cookRequirements } from "@/data/frontierCook";
import { carpenterRequirements } from "@/data/frontierCarpenter";
import { blacksmithRequirements } from "@/data/frontierBlacksmith";
import { preacherRequirements } from "@/data/frontierPreacher";
import { hunterRequirements } from "@/data/frontierHunter";
import { skinnerRequirements } from "@/data/frontierSkinner";
import { archerRequirements } from "@/data/frontierArcher";
import { hawkmanRequirements } from "@/data/frontierHawkman";
import { trekkerRequirements } from "@/data/frontierTrekker";
import { knifemanRequirements } from "@/data/frontierKnifeman";
import { soldierRequirements } from "@/data/frontierSoldier";
import { musicianRequirements } from "@/data/frontierMusician";
import { tradesmanRequirements } from "@/data/frontierTradesman";

interface SkillNode {
  key: string;
  title: string;
  shortTitle: string;
  target: number;
  requirements: { id: string; title: string; points: number }[];
}

const SKILL_NODES: SkillNode[] = [
  { key: "tribesman-trail", title: "Frontier Tribesman", shortTitle: "Tribesman", target: 15, requirements: tribesmanRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "rifleman-trail", title: "Frontier Rifleman", shortTitle: "Rifleman", target: 15, requirements: riflemanRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "scrivener-trail", title: "Frontier Scrivener", shortTitle: "Scrivener", target: 15, requirements: scrivenerRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "cook-trail", title: "Frontier Cook", shortTitle: "Cook", target: 15, requirements: cookRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "carpenter-trail", title: "Frontier Carpenter", shortTitle: "Carpenter", target: 15, requirements: carpenterRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "blacksmith-trail", title: "Frontier Blacksmith", shortTitle: "Blacksmith", target: 15, requirements: blacksmithRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "preacher-trail", title: "Frontier Preacher", shortTitle: "Preacher", target: 15, requirements: preacherRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "hunter-trail", title: "Frontier Hunter", shortTitle: "Hunter", target: 15, requirements: hunterRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "skinner-trail", title: "Frontier Skinner", shortTitle: "Skinner", target: 15, requirements: skinnerRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "archer-trail", title: "Frontier Archer", shortTitle: "Archer", target: 15, requirements: archerRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "hawkman-trail", title: "Frontier Hawkman", shortTitle: "Hawkman", target: 15, requirements: hawkmanRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "trekker-trail", title: "Frontier Trekker", shortTitle: "Trekker", target: 15, requirements: trekkerRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "knifeman-trail", title: "Frontier Knifeman", shortTitle: "Knifeman", target: 15, requirements: knifemanRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "soldier-trail", title: "Frontier Soldier", shortTitle: "Soldier", target: 15, requirements: soldierRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "musician-trail", title: "Frontier Musician", shortTitle: "Musician", target: 15, requirements: musicianRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
  { key: "tradesman-trail", title: "Frontier Tradesman", shortTitle: "Tradesman", target: 15, requirements: tradesmanRequirements.map(r => ({ id: r.id, title: r.title, points: r.points })) },
];

function getNodePosition(index: number, total: number, centerX: number, centerY: number, radius: number) {
  const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
  return {
    x: centerX + Math.cos(angle) * radius,
    y: centerY + Math.sin(angle) * radius,
    angle
  };
}

function getStepPosition(stepIndex: number, totalSteps: number, parentX: number, parentY: number, angle: number, baseRadius: number) {
  const stepRadius = baseRadius + 60 + (stepIndex * 30);
  return {
    x: parentX + Math.cos(angle) * (60 + stepIndex * 30),
    y: parentY + Math.sin(angle) * (60 + stepIndex * 30)
  };
}

export function SkillTreeMap() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);

  const { data: skillProgress = {}, isLoading } = useQuery<Record<string, Record<string, string>>>({
    queryKey: ["skill-progress", user?.id],
    queryFn: async () => {
      const res = await fetch("/api/skill-progress", { credentials: "include" });
      if (!res.ok) return {};
      return res.json();
    },
    enabled: !!user
  });

  const getSkillCompletion = (node: SkillNode) => {
    const trailData = skillProgress[node.key] || {};
    let pointsEarned = 0;
    node.requirements.forEach(req => {
      if (trailData[req.id] === "completed") {
        pointsEarned += req.points;
      }
    });
    return { 
      pointsEarned, 
      isComplete: pointsEarned >= node.target,
      completedReqs: Object.keys(trailData).filter(k => trailData[k] === "completed")
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging) {
      setTransform(prev => ({
        ...prev,
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      }));
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setTransform(prev => ({
      ...prev,
      scale: Math.min(Math.max(prev.scale * delta, 0.3), 3)
    }));
  };

  const zoomIn = () => setTransform(prev => ({ ...prev, scale: Math.min(prev.scale * 1.2, 3) }));
  const zoomOut = () => setTransform(prev => ({ ...prev, scale: Math.max(prev.scale / 1.2, 0.3) }));
  const resetView = () => setTransform({ x: 0, y: 0, scale: 1 });

  const centerX = 700;
  const centerY = 600;
  const radius = 400;

  const completedSkills = SKILL_NODES.filter(n => getSkillCompletion(n).isComplete).length;

  if (isLoading) {
    return (
      <div className="h-[600px] flex items-center justify-center bg-stone-900/50 rounded-xl border border-stone-700">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute top-4 right-4 z-20 flex gap-2">
        <Button size="sm" variant="outline" onClick={zoomIn} className="bg-stone-800 border-stone-600" data-testid="button-zoom-in">
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button size="sm" variant="outline" onClick={zoomOut} className="bg-stone-800 border-stone-600" data-testid="button-zoom-out">
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button size="sm" variant="outline" onClick={resetView} className="bg-stone-800 border-stone-600" data-testid="button-reset-view">
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-stone-800/80 px-3 py-2 rounded-lg border border-stone-600">
        <Move className="w-4 h-4 text-stone-400" />
        <span className="text-sm text-stone-400">Drag to pan, scroll/pinch to zoom</span>
      </div>

      <div
        ref={containerRef}
        className="h-[750px] overflow-hidden bg-gradient-to-b from-stone-900 to-stone-950 rounded-xl border border-stone-700 cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
      >
        <div
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transformOrigin: "center center",
            transition: isDragging ? "none" : "transform 0.1s ease-out"
          }}
          className="w-[1400px] h-[1200px] relative"
        >
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {SKILL_NODES.map((node, index) => {
              const pos = getNodePosition(index, SKILL_NODES.length, centerX, centerY, radius);
              const { isComplete, pointsEarned, completedReqs } = getSkillCompletion(node);
              const progress = Math.min(100, (pointsEarned / node.target) * 100);
              
              return (
                <g key={`lines-${node.key}`}>
                  <line
                    x1={centerX}
                    y1={centerY}
                    x2={pos.x}
                    y2={pos.y}
                    stroke={isComplete ? "#22c55e" : pointsEarned > 0 ? "#f59e0b" : "#44403c"}
                    strokeWidth={isComplete ? 4 : 2}
                    strokeDasharray={isComplete ? "none" : pointsEarned > 0 ? "none" : "8,4"}
                    className={isComplete ? "drop-shadow-[0_0_10px_rgba(34,197,94,0.6)]" : ""}
                  />
                  
                  {expandedSkill === node.key && node.requirements.slice(0, 6).map((req, stepIdx) => {
                    const stepPos = getStepPosition(stepIdx, node.requirements.length, pos.x, pos.y, pos.angle, radius);
                    const isStepComplete = completedReqs.includes(req.id);
                    return (
                      <line
                        key={`step-line-${req.id}`}
                        x1={stepIdx === 0 ? pos.x : pos.x + Math.cos(pos.angle) * (30 + (stepIdx - 1) * 30)}
                        y1={stepIdx === 0 ? pos.y : pos.y + Math.sin(pos.angle) * (30 + (stepIdx - 1) * 30)}
                        x2={stepPos.x}
                        y2={stepPos.y}
                        stroke={isStepComplete ? "#22c55e" : "#57534e"}
                        strokeWidth={2}
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>

          <motion.div
            className="absolute w-36 h-36 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 border-4 border-amber-300 flex items-center justify-center shadow-2xl cursor-pointer"
            style={{ left: centerX - 72, top: centerY - 72 }}
            whileHover={{ scale: 1.05 }}
            animate={{ 
              boxShadow: completedSkills > 0 
                ? ["0 0 20px rgba(245,158,11,0.4)", "0 0 40px rgba(245,158,11,0.6)", "0 0 20px rgba(245,158,11,0.4)"]
                : "0 0 20px rgba(245,158,11,0.3)"
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="text-center">
              <Star className="w-8 h-8 text-white mx-auto mb-1" />
              <div className="text-white font-bold text-lg">SKILLS</div>
              <div className="text-amber-100 text-xs">Side Quest</div>
              <div className="text-white text-sm font-bold mt-1">
                {completedSkills}/16
              </div>
            </div>
          </motion.div>

          {SKILL_NODES.map((node, index) => {
            const pos = getNodePosition(index, SKILL_NODES.length, centerX, centerY, radius);
            const { pointsEarned, isComplete, completedReqs } = getSkillCompletion(node);
            const progress = Math.min(100, (pointsEarned / node.target) * 100);
            const isHovered = hoveredNode === node.key;
            const isExpanded = expandedSkill === node.key;

            return (
              <g key={node.key}>
                <motion.div
                  data-testid={`skill-node-${node.key}`}
                  className={`absolute w-28 h-28 rounded-full cursor-pointer transition-all duration-300 ${
                    isComplete 
                      ? "bg-gradient-to-br from-green-500 to-green-700 border-4 border-green-300" 
                      : pointsEarned > 0
                      ? "bg-gradient-to-br from-amber-600 to-amber-800 border-4 border-amber-400"
                      : "bg-gradient-to-br from-stone-600 to-stone-800 border-4 border-stone-400"
                  }`}
                  style={{ 
                    left: pos.x - 56, 
                    top: pos.y - 56,
                    zIndex: isHovered || isExpanded ? 10 : 1,
                    boxShadow: isComplete 
                      ? "0 0 30px rgba(34,197,94,0.6)" 
                      : pointsEarned > 0 
                      ? "0 0 20px rgba(245,158,11,0.4)" 
                      : "none"
                  }}
                  whileHover={{ scale: 1.1 }}
                  animate={isComplete ? {
                    boxShadow: ["0 0 20px rgba(34,197,94,0.4)", "0 0 40px rgba(34,197,94,0.7)", "0 0 20px rgba(34,197,94,0.4)"]
                  } : {}}
                  transition={isComplete ? { duration: 2, repeat: Infinity } : {}}
                  onHoverStart={() => setHoveredNode(node.key)}
                  onHoverEnd={() => setHoveredNode(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isExpanded) {
                      navigate(`/${node.key}`);
                    } else {
                      setExpandedSkill(isExpanded ? null : node.key);
                    }
                  }}
                >
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-2 relative">
                    {isComplete ? (
                      <CheckCircle2 className="w-7 h-7 text-green-100 mb-1" />
                    ) : (
                      <Circle className="w-7 h-7 text-white/70 mb-1" />
                    )}
                    <span className={`text-sm font-bold leading-tight ${isComplete ? "text-green-50" : "text-white"}`}>
                      {node.shortTitle}
                    </span>
                    <span className={`text-xs mt-1 font-medium ${isComplete ? "text-green-100" : "text-white/80"}`}>
                      {pointsEarned}/{node.target} pts
                    </span>
                  </div>

                  {!isComplete && pointsEarned > 0 && (
                    <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
                      <circle
                        cx="56"
                        cy="56"
                        r="52"
                        fill="none"
                        stroke="rgba(255,255,255,0.2)"
                        strokeWidth="4"
                      />
                      <circle
                        cx="56"
                        cy="56"
                        r="52"
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="4"
                        strokeDasharray={`${progress * 3.27} 327`}
                        strokeLinecap="round"
                        className="drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]"
                      />
                    </svg>
                  )}
                </motion.div>

                {isExpanded && node.requirements.slice(0, 6).map((req, stepIdx) => {
                  const stepPos = getStepPosition(stepIdx, 6, pos.x, pos.y, pos.angle, radius);
                  const isStepComplete = completedReqs.includes(req.id);
                  
                  return (
                    <motion.div
                      key={req.id}
                      data-testid={`step-node-${node.key}-${req.id}`}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0 }}
                      transition={{ delay: stepIdx * 0.05 }}
                      className={`absolute w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer ${
                        isStepComplete
                          ? "bg-green-600 border-2 border-green-300 text-white shadow-[0_0_12px_rgba(34,197,94,0.5)]"
                          : "bg-stone-700 border-2 border-stone-500 text-stone-300"
                      }`}
                      style={{
                        left: stepPos.x - 20,
                        top: stepPos.y - 20,
                        zIndex: 5
                      }}
                      whileHover={{ scale: 1.2 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/${node.key}`);
                      }}
                    >
                      {req.points}
                    </motion.div>
                  );
                })}
              </g>
            );
          })}

          {hoveredNode && !expandedSkill && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bg-stone-800 border border-amber-500 rounded-lg p-3 shadow-xl z-30 pointer-events-none max-w-[200px]"
              style={{
                left: getNodePosition(SKILL_NODES.findIndex(n => n.key === hoveredNode), SKILL_NODES.length, centerX, centerY, radius).x + 70,
                top: getNodePosition(SKILL_NODES.findIndex(n => n.key === hoveredNode), SKILL_NODES.length, centerX, centerY, radius).y - 40
              }}
            >
              <div className="text-amber-200 font-bold text-sm">
                {SKILL_NODES.find(n => n.key === hoveredNode)?.title}
              </div>
              <div className="text-stone-400 text-xs mt-1">
                Click to expand, click again to view
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-4 md:grid-cols-8 gap-2">
        {SKILL_NODES.map(node => {
          const { pointsEarned, isComplete } = getSkillCompletion(node);
          return (
            <button
              key={node.key}
              data-testid={`button-quick-${node.key}`}
              onClick={() => navigate(`/${node.key}`)}
              className={`p-2 rounded-lg text-xs font-medium transition-all ${
                isComplete
                  ? "bg-green-900/50 text-green-300 border border-green-600 shadow-[0_0_10px_rgba(34,197,94,0.3)]"
                  : pointsEarned > 0
                  ? "bg-amber-900/30 text-amber-300 border border-amber-600"
                  : "bg-stone-800/50 text-stone-400 border border-stone-700 hover:bg-stone-700/50"
              }`}
            >
              {node.shortTitle}
            </button>
          );
        })}
      </div>
    </div>
  );
}
