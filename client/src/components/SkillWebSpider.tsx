import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import { ZoomIn, ZoomOut, RotateCcw, CheckCircle2, Circle, X, ChevronLeft, Star, Share2, Target, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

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

interface SkillDef {
  key: string;
  title: string;
  shortTitle: string;
  category: string;
  color: string;
  requirements: { id: string; title: string; points: number; category: string }[];
}

const CATEGORY_COLORS: Record<string, string> = {
  outdoor: "#22c55e",
  combat: "#ef4444", 
  craft: "#8b5cf6",
  knowledge: "#3b82f6",
  service: "#f59e0b",
  trade: "#06b6d4",
};

const SKILLS: SkillDef[] = [
  { key: "archer-trail", title: "Frontier Archer", shortTitle: "Archer", category: "combat", color: CATEGORY_COLORS.combat, requirements: archerRequirements.map(r => ({ id: `archer-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "rifleman-trail", title: "Frontier Rifleman", shortTitle: "Rifleman", category: "combat", color: CATEGORY_COLORS.combat, requirements: riflemanRequirements.map(r => ({ id: `rifleman-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "soldier-trail", title: "Frontier Soldier", shortTitle: "Soldier", category: "combat", color: CATEGORY_COLORS.combat, requirements: soldierRequirements.map(r => ({ id: `soldier-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "hunter-trail", title: "Frontier Hunter", shortTitle: "Hunter", category: "outdoor", color: CATEGORY_COLORS.outdoor, requirements: hunterRequirements.map(r => ({ id: `hunter-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "trekker-trail", title: "Frontier Trekker", shortTitle: "Trekker", category: "outdoor", color: CATEGORY_COLORS.outdoor, requirements: trekkerRequirements.map(r => ({ id: `trekker-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "hawkman-trail", title: "Frontier Hawkman", shortTitle: "Hawkman", category: "outdoor", color: CATEGORY_COLORS.outdoor, requirements: hawkmanRequirements.map(r => ({ id: `hawkman-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "knifeman-trail", title: "Frontier Knifeman", shortTitle: "Knifeman", category: "craft", color: CATEGORY_COLORS.craft, requirements: knifemanRequirements.map(r => ({ id: `knifeman-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "carpenter-trail", title: "Frontier Carpenter", shortTitle: "Carpenter", category: "craft", color: CATEGORY_COLORS.craft, requirements: carpenterRequirements.map(r => ({ id: `carpenter-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "blacksmith-trail", title: "Frontier Blacksmith", shortTitle: "Blacksmith", category: "craft", color: CATEGORY_COLORS.craft, requirements: blacksmithRequirements.map(r => ({ id: `blacksmith-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "skinner-trail", title: "Frontier Skinner", shortTitle: "Skinner", category: "craft", color: CATEGORY_COLORS.craft, requirements: skinnerRequirements.map(r => ({ id: `skinner-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "cook-trail", title: "Frontier Cook", shortTitle: "Cook", category: "trade", color: CATEGORY_COLORS.trade, requirements: cookRequirements.map(r => ({ id: `cook-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "tradesman-trail", title: "Frontier Tradesman", shortTitle: "Tradesman", category: "trade", color: CATEGORY_COLORS.trade, requirements: tradesmanRequirements.map(r => ({ id: `tradesman-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "tribesman-trail", title: "Frontier Tribesman", shortTitle: "Tribesman", category: "knowledge", color: CATEGORY_COLORS.knowledge, requirements: tribesmanRequirements.map(r => ({ id: `tribesman-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "scrivener-trail", title: "Frontier Scrivener", shortTitle: "Scrivener", category: "knowledge", color: CATEGORY_COLORS.knowledge, requirements: scrivenerRequirements.map(r => ({ id: `scrivener-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "preacher-trail", title: "Frontier Preacher", shortTitle: "Preacher", category: "service", color: CATEGORY_COLORS.service, requirements: preacherRequirements.map(r => ({ id: `preacher-${r.id}`, title: r.title, points: r.points, category: r.category })) },
  { key: "musician-trail", title: "Frontier Musician", shortTitle: "Musician", category: "service", color: CATEGORY_COLORS.service, requirements: musicianRequirements.map(r => ({ id: `musician-${r.id}`, title: r.title, points: r.points, category: r.category })) },
];

const SHARED_REQUIREMENTS: Record<string, { title: string; points: number; skills: string[] }> = {
  "quiver-build": { title: "Quiver Build", points: 2, skills: ["archer-trail", "skinner-trail"] },
  "arm-guard": { title: "Arm Guard / Finger Guard", points: 1, skills: ["archer-trail", "skinner-trail"] },
  "shelter-build": { title: "Shelter Building", points: 2, skills: ["trekker-trail", "hunter-trail", "hawkman-trail"] },
  "fire-starting": { title: "Fire Starting", points: 2, skills: ["trekker-trail", "cook-trail", "hunter-trail"] },
  "knife-safety": { title: "Knife Safety & Care", points: 1, skills: ["knifeman-trail", "skinner-trail", "carpenter-trail"] },
  "leather-work": { title: "Basic Leatherwork", points: 2, skills: ["skinner-trail", "tradesman-trail"] },
  "cooking-outdoor": { title: "Outdoor Cooking", points: 2, skills: ["cook-trail", "trekker-trail", "hunter-trail"] },
  "first-aid": { title: "First Aid Basics", points: 1, skills: ["soldier-trail", "trekker-trail", "hunter-trail"] },
  "rope-work": { title: "Rope & Knot Work", points: 2, skills: ["carpenter-trail", "trekker-trail", "soldier-trail"] },
  "navigation": { title: "Map & Compass", points: 2, skills: ["trekker-trail", "hunter-trail", "soldier-trail"] },
};

const CENTER_X = 600;
const CENTER_Y = 600;
const OUTER_RADIUS = 480;
const INNER_RINGS = [180, 280, 380];

export function SkillWebSpider() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 0.85 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedSkill, setSelectedSkill] = useState<SkillDef | null>(null);
  const [selectedReq, setSelectedReq] = useState<{ id: string; title: string; points: number; skillKey: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  
  const lastTouchRef = useRef<{ x: number; y: number; dist: number } | null>(null);
  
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
  
  const toggleRequirement = (reqId: string) => {
    const newIds = completedIds.includes(reqId)
      ? completedIds.filter(id => id !== reqId)
      : [...completedIds, reqId];
    updateProgressMutation.mutate(newIds);
    
    if (!completedIds.includes(reqId)) {
      toast.success("Requirement completed!");
    }
  };
  
  const getSkillProgress = (skill: SkillDef) => {
    let points = 0;
    skill.requirements.forEach(req => {
      if (completedIds.includes(req.id)) {
        points += req.points;
      }
    });
    Object.entries(SHARED_REQUIREMENTS).forEach(([sharedId, shared]) => {
      if (shared.skills.includes(skill.key) && completedIds.includes(sharedId)) {
        points += shared.points;
      }
    });
    return { points, target: 15, isComplete: points >= 15 };
  };
  
  const getSkillPosition = (index: number, total: number) => {
    const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
    return {
      x: CENTER_X + Math.cos(angle) * OUTER_RADIUS,
      y: CENTER_Y + Math.sin(angle) * OUTER_RADIUS,
      angle
    };
  };
  
  const getReqPosition = (reqIndex: number, totalReqs: number, skillAngle: number) => {
    const maxPerRing = 4;
    const ringIdx = Math.floor(reqIndex / maxPerRing);
    const posInRing = reqIndex % maxPerRing;
    const countInRing = Math.min(maxPerRing, totalReqs - ringIdx * maxPerRing);
    
    const spreadAngle = 0.25;
    const offset = countInRing > 1 
      ? (posInRing - (countInRing - 1) / 2) * (spreadAngle / countInRing)
      : 0;
    const angle = skillAngle + offset;
    const radius = INNER_RINGS[Math.min(ringIdx, INNER_RINGS.length - 1)];
    return {
      x: CENTER_X + Math.cos(angle) * radius,
      y: CENTER_Y + Math.sin(angle) * radius
    };
  };
  
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    }
  }, [transform.x, transform.y]);
  
  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (isDragging) {
      setTransform(prev => ({
        ...prev,
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      }));
    }
  }, [isDragging, dragStart]);
  
  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  }, []);
  
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setTransform(prev => ({
      ...prev,
      scale: Math.min(Math.max(prev.scale * delta, 0.3), 2.5)
    }));
  }, []);
  
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const dist = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
      const midX = (touch1.clientX + touch2.clientX) / 2;
      const midY = (touch1.clientY + touch2.clientY) / 2;
      lastTouchRef.current = { x: midX, y: midY, dist };
    } else if (e.touches.length === 1) {
      const touch = e.touches[0];
      setDragStart({ x: touch.clientX - transform.x, y: touch.clientY - transform.y });
      setIsDragging(true);
    }
  }, [transform.x, transform.y]);
  
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastTouchRef.current) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const dist = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
      const scale = dist / lastTouchRef.current.dist;
      setTransform(prev => ({
        ...prev,
        scale: Math.min(Math.max(prev.scale * scale, 0.3), 2.5)
      }));
      lastTouchRef.current.dist = dist;
    } else if (e.touches.length === 1 && isDragging) {
      const touch = e.touches[0];
      setTransform(prev => ({
        ...prev,
        x: touch.clientX - dragStart.x,
        y: touch.clientY - dragStart.y
      }));
    }
  }, [isDragging, dragStart]);
  
  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
    lastTouchRef.current = null;
  }, []);
  
  const zoomIn = () => setTransform(prev => ({ ...prev, scale: Math.min(prev.scale * 1.3, 2.5) }));
  const zoomOut = () => setTransform(prev => ({ ...prev, scale: Math.max(prev.scale / 1.3, 0.3) }));
  const resetView = () => setTransform({ x: 0, y: 0, scale: 0.85 });
  
  const filteredSkills = useMemo(() => {
    return SKILLS.filter(skill => {
      if (categoryFilter && skill.category !== categoryFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (skill.title.toLowerCase().includes(q)) return true;
        if (skill.requirements.some(r => r.title.toLowerCase().includes(q))) return true;
        return false;
      }
      return true;
    });
  }, [categoryFilter, searchQuery]);
  
  const totalCompleted = SKILLS.reduce((acc, skill) => acc + (getSkillProgress(skill).isComplete ? 1 : 0), 0);
  
  const categories = Array.from(new Set(SKILLS.map(s => s.category)));
  
  return (
    <div className="relative w-full h-[calc(100vh-120px)] min-h-[500px] bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900 rounded-xl overflow-hidden touch-none">
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills or requirements..."
              className="pl-9 bg-stone-800/90 border-stone-700 text-sm h-10"
              data-testid="search-skills"
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowFilters(!showFilters)}
            className="bg-stone-800/90 border-stone-700 h-10 w-10"
            data-testid="toggle-filters"
          >
            <Filter className="w-4 h-4" />
          </Button>
        </div>
        
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-wrap gap-2 bg-stone-800/90 p-2 rounded-lg border border-stone-700"
            >
              <Badge
                variant={categoryFilter === null ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setCategoryFilter(null)}
                data-testid="filter-all"
              >
                All
              </Badge>
              {categories.map(cat => (
                <Badge
                  key={cat}
                  variant={categoryFilter === cat ? "default" : "outline"}
                  className="cursor-pointer capitalize"
                  style={{ backgroundColor: categoryFilter === cat ? CATEGORY_COLORS[cat] : undefined }}
                  onClick={() => setCategoryFilter(cat)}
                  data-testid={`filter-${cat}`}
                >
                  {cat}
                </Badge>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <div className="absolute bottom-3 left-3 z-20 flex flex-col gap-1">
        <Button variant="secondary" size="icon" onClick={zoomIn} className="bg-stone-800/90 w-10 h-10" data-testid="zoom-in">
          <ZoomIn className="w-5 h-5" />
        </Button>
        <Button variant="secondary" size="icon" onClick={zoomOut} className="bg-stone-800/90 w-10 h-10" data-testid="zoom-out">
          <ZoomOut className="w-5 h-5" />
        </Button>
        <Button variant="secondary" size="icon" onClick={resetView} className="bg-stone-800/90 w-10 h-10" data-testid="reset-view">
          <RotateCcw className="w-5 h-5" />
        </Button>
      </div>
      
      <div className="absolute top-3 right-3 z-20 bg-stone-800/90 rounded-lg px-3 py-2 border border-stone-700">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-yellow-500" />
          <span className="text-sm font-medium">{totalCompleted}/16 Skills</span>
        </div>
      </div>
      
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        data-testid="skill-web-canvas"
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1200 1200"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transformOrigin: "center center"
          }}
        >
          <defs>
            <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          
          {INNER_RINGS.map((radius, i) => (
            <circle
              key={`ring-${i}`}
              cx={CENTER_X}
              cy={CENTER_Y}
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          ))}
          <circle cx={CENTER_X} cy={CENTER_Y} r={OUTER_RADIUS} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2" />
          
          {SKILLS.map((_, i) => {
            const pos = getSkillPosition(i, SKILLS.length);
            return (
              <line
                key={`spoke-${i}`}
                x1={CENTER_X}
                y1={CENTER_Y}
                x2={pos.x}
                y2={pos.y}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1"
              />
            );
          })}
          
          {Object.entries(SHARED_REQUIREMENTS).map(([sharedId, shared]) => {
            const skillPositions = shared.skills.map(sk => {
              const idx = SKILLS.findIndex(s => s.key === sk);
              if (idx === -1) return null;
              return getSkillPosition(idx, SKILLS.length);
            }).filter(Boolean) as { x: number; y: number }[];
            
            if (skillPositions.length < 2) return null;
            
            const isCompleted = completedIds.includes(sharedId);
            const centerPos = {
              x: skillPositions.reduce((a, p) => a + p.x, 0) / skillPositions.length,
              y: skillPositions.reduce((a, p) => a + p.y, 0) / skillPositions.length
            };
            const sharedRadius = (INNER_RINGS[0] + INNER_RINGS[1]) / 2;
            const scaledPos = {
              x: CENTER_X + (centerPos.x - CENTER_X) * (sharedRadius / OUTER_RADIUS),
              y: CENTER_Y + (centerPos.y - CENTER_Y) * (sharedRadius / OUTER_RADIUS)
            };
            
            return (
              <g key={sharedId}>
                {skillPositions.map((sp, i) => (
                  <line
                    key={`shared-line-${i}`}
                    x1={scaledPos.x}
                    y1={scaledPos.y}
                    x2={sp.x}
                    y2={sp.y}
                    stroke={isCompleted ? "#fbbf24" : "rgba(251,191,36,0.3)"}
                    strokeWidth={isCompleted ? 2 : 1}
                    strokeDasharray={isCompleted ? undefined : "3 3"}
                  />
                ))}
                <circle
                  cx={scaledPos.x}
                  cy={scaledPos.y}
                  r={18}
                  fill={isCompleted ? "#fbbf24" : "#44403c"}
                  stroke={isCompleted ? "#fef08a" : "#78716c"}
                  strokeWidth="2"
                  className="cursor-pointer transition-all hover:scale-110"
                  filter={isCompleted ? "url(#glow)" : undefined}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleRequirement(sharedId);
                  }}
                  data-testid={`shared-req-${sharedId}`}
                />
                <Share2 
                  x={scaledPos.x - 8} 
                  y={scaledPos.y - 8} 
                  width={16} 
                  height={16} 
                  className="pointer-events-none"
                  color={isCompleted ? "#1c1917" : "#a8a29e"}
                />
              </g>
            );
          })}
          
          <circle cx={CENTER_X} cy={CENTER_Y} r={70} fill="url(#centerGlow)" />
          <circle cx={CENTER_X} cy={CENTER_Y} r={50} fill="#292524" stroke="#fbbf24" strokeWidth="3" />
          <text x={CENTER_X} y={CENTER_Y - 8} textAnchor="middle" fill="#fbbf24" fontSize="14" fontWeight="bold">SKILL</text>
          <text x={CENTER_X} y={CENTER_Y + 10} textAnchor="middle" fill="#fbbf24" fontSize="14" fontWeight="bold">WEB</text>
          
          {filteredSkills.map((skill, i) => {
            const originalIndex = SKILLS.findIndex(s => s.key === skill.key);
            const pos = getSkillPosition(originalIndex, SKILLS.length);
            const progress = getSkillProgress(skill);
            const isHighlighted = searchQuery && skill.title.toLowerCase().includes(searchQuery.toLowerCase());
            
            return (
              <g key={skill.key}>
                {skill.requirements.slice(0, 12).map((req, ri) => {
                  const reqPos = getReqPosition(ri, Math.min(skill.requirements.length, 12), pos.angle);
                  const isCompleted = completedIds.includes(req.id);
                  const isReqHighlighted = searchQuery && req.title.toLowerCase().includes(searchQuery.toLowerCase());
                  
                  return (
                    <g key={req.id}>
                      <line
                        x1={pos.x}
                        y1={pos.y}
                        x2={reqPos.x}
                        y2={reqPos.y}
                        stroke={isCompleted ? skill.color : "rgba(255,255,255,0.15)"}
                        strokeWidth={isCompleted ? 2 : 1}
                      />
                      <circle
                        cx={reqPos.x}
                        cy={reqPos.y}
                        r={isReqHighlighted ? 14 : 10}
                        fill={isCompleted ? skill.color : "#292524"}
                        stroke={isReqHighlighted ? "#fbbf24" : (isCompleted ? skill.color : "#57534e")}
                        strokeWidth={isReqHighlighted ? 3 : 2}
                        className="cursor-pointer transition-all hover:scale-125"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedReq({ ...req, skillKey: skill.key });
                        }}
                        data-testid={`req-${req.id}`}
                      />
                      {isCompleted && (
                        <CheckCircle2
                          x={reqPos.x - 6}
                          y={reqPos.y - 6}
                          width={12}
                          height={12}
                          className="pointer-events-none"
                          color="#fff"
                        />
                      )}
                    </g>
                  );
                })}
                
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isHighlighted ? 45 : 38}
                  fill={progress.isComplete ? skill.color : "#1c1917"}
                  stroke={isHighlighted ? "#fbbf24" : skill.color}
                  strokeWidth={isHighlighted ? 4 : 3}
                  className="cursor-pointer transition-all hover:scale-110"
                  filter={progress.isComplete ? "url(#glow)" : undefined}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSkill(skill);
                  }}
                  data-testid={`skill-${skill.key}`}
                />
                
                <text
                  x={pos.x}
                  y={pos.y - 5}
                  textAnchor="middle"
                  fill={progress.isComplete ? "#1c1917" : "#e7e5e4"}
                  fontSize="11"
                  fontWeight="bold"
                  className="pointer-events-none select-none"
                >
                  {skill.shortTitle}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + 10}
                  textAnchor="middle"
                  fill={progress.isComplete ? "#1c1917" : "#a8a29e"}
                  fontSize="10"
                  className="pointer-events-none select-none"
                >
                  {progress.points}/{progress.target}
                </text>
                
                {progress.isComplete && (
                  <Star
                    x={pos.x - 8}
                    y={pos.y - 30}
                    width={16}
                    height={16}
                    className="pointer-events-none"
                    fill="#fbbf24"
                    color="#fbbf24"
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>
      
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute top-0 right-0 h-full w-full sm:w-96 bg-stone-900/95 border-l border-stone-700 z-30 overflow-y-auto"
            data-testid="skill-panel"
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <Button variant="ghost" size="sm" onClick={() => setSelectedSkill(null)} data-testid="close-skill-panel">
                  <ChevronLeft className="w-5 h-5 mr-1" /> Back
                </Button>
              </div>
              
              <div className="text-center mb-6">
                <div 
                  className="w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center border-4"
                  style={{ 
                    backgroundColor: getSkillProgress(selectedSkill).isComplete ? selectedSkill.color : "#1c1917",
                    borderColor: selectedSkill.color 
                  }}
                >
                  {getSkillProgress(selectedSkill).isComplete ? (
                    <Star className="w-10 h-10 text-white" />
                  ) : (
                    <Target className="w-10 h-10" style={{ color: selectedSkill.color }} />
                  )}
                </div>
                <h2 className="text-xl font-bold">{selectedSkill.title}</h2>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <Badge style={{ backgroundColor: selectedSkill.color }} className="capitalize">{selectedSkill.category}</Badge>
                  <span className="text-stone-400">
                    {getSkillProgress(selectedSkill).points}/{getSkillProgress(selectedSkill).target} points
                  </span>
                </div>
                
                <div className="w-full bg-stone-700 rounded-full h-3 mt-4">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${Math.min(100, (getSkillProgress(selectedSkill).points / 15) * 100)}%`,
                      backgroundColor: selectedSkill.color
                    }}
                  />
                </div>
              </div>
              
              <h3 className="font-semibold mb-3 text-stone-300">Requirements</h3>
              <div className="space-y-2">
                {selectedSkill.requirements.map(req => {
                  const isCompleted = completedIds.includes(req.id);
                  return (
                    <div
                      key={req.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        isCompleted 
                          ? "bg-green-900/30 border-green-700" 
                          : "bg-stone-800 border-stone-700 hover:border-stone-500"
                      }`}
                      onClick={() => toggleRequirement(req.id)}
                      data-testid={`panel-req-${req.id}`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-stone-500 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${isCompleted ? "text-green-200" : "text-stone-200"}`}>{req.title}</p>
                        <p className="text-xs text-stone-500">{req.category}</p>
                      </div>
                      <Badge variant="outline" className="flex-shrink-0">{req.points} pt{req.points > 1 ? "s" : ""}</Badge>
                    </div>
                  );
                })}
              </div>
              
              {Object.entries(SHARED_REQUIREMENTS)
                .filter(([_, shared]) => shared.skills.includes(selectedSkill.key))
                .map(([sharedId, shared]) => {
                  const isCompleted = completedIds.includes(sharedId);
                  const otherSkills = shared.skills.filter(s => s !== selectedSkill.key);
                  return (
                    <div
                      key={sharedId}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all mt-2 ${
                        isCompleted 
                          ? "bg-yellow-900/30 border-yellow-700" 
                          : "bg-stone-800 border-stone-700 hover:border-stone-500"
                      }`}
                      onClick={() => toggleRequirement(sharedId)}
                      data-testid={`panel-shared-${sharedId}`}
                    >
                      <Share2 className={`w-5 h-5 flex-shrink-0 ${isCompleted ? "text-yellow-500" : "text-stone-500"}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${isCompleted ? "text-yellow-200" : "text-stone-200"}`}>{shared.title}</p>
                        <p className="text-xs text-stone-500">
                          Shared with: {otherSkills.map(s => SKILLS.find(sk => sk.key === s)?.shortTitle).join(", ")}
                        </p>
                      </div>
                      <Badge variant="outline" className="flex-shrink-0 border-yellow-600">{shared.points} pts</Badge>
                    </div>
                  );
                })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {selectedReq && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-stone-800 rounded-xl border border-stone-600 p-4 max-w-sm w-[90%] z-30 shadow-2xl"
            data-testid="req-popup"
          >
            <button
              onClick={() => setSelectedReq(null)}
              className="absolute top-2 right-2 text-stone-400 hover:text-white"
              data-testid="close-req-popup"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg pr-6">{selectedReq.title}</h3>
            <p className="text-stone-400 text-sm mt-1">{selectedReq.points} point{selectedReq.points > 1 ? "s" : ""}</p>
            <Button
              className="w-full mt-4"
              variant={completedIds.includes(selectedReq.id) ? "destructive" : "default"}
              onClick={() => {
                toggleRequirement(selectedReq.id);
                setSelectedReq(null);
              }}
              data-testid="toggle-req-btn"
            >
              {completedIds.includes(selectedReq.id) ? "Mark Incomplete" : "Mark Complete"}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-stone-900/80 z-50">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      )}
    </div>
  );
}
