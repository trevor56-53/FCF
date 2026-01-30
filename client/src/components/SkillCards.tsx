import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { CheckCircle, ChevronRight, Lock, Users, Crosshair, Target, Utensils, Hammer, Book, Scroll, Music } from "lucide-react";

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

interface SkillData {
  id: string;
  name: string;
  shortName: string;
  icon: React.ReactNode;
  link: string;
  category: "combat" | "craft" | "wisdom" | "survival";
  totalPoints: number;
  requirements: SimpleReq[];
  description: string;
}

const mapReqs = (reqs: { id: string; title: string; points: number }[]): SimpleReq[] => 
  reqs.map(r => ({ id: r.id, title: r.title, points: r.points }));

const SKILLS: SkillData[] = [
  { id: "tribesman", name: "Frontier Tribesman", shortName: "Tribesman", icon: <Users className="w-6 h-6" />, link: "/tribesman-trail", category: "wisdom", totalPoints: 15, requirements: mapReqs(tribesmanRequirements), description: "Learn about Native American tribes and frontier culture" },
  { id: "rifleman", name: "Frontier Rifleman", shortName: "Rifleman", icon: <Crosshair className="w-6 h-6" />, link: "/rifleman-trail", category: "combat", totalPoints: 15, requirements: mapReqs(riflemanRequirements), description: "Master black powder rifles and marksmanship" },
  { id: "archer", name: "Frontier Archer", shortName: "Archer", icon: <Target className="w-6 h-6" />, link: "/archer-trail", category: "combat", totalPoints: 15, requirements: mapReqs(archerRequirements), description: "Develop archery skills with traditional bows" },
  { id: "cook", name: "Frontier Cook", shortName: "Cook", icon: <Utensils className="w-6 h-6" />, link: "/cook-trail", category: "craft", totalPoints: 15, requirements: mapReqs(cookRequirements), description: "Learn outdoor cooking with Dutch ovens and open fire" },
  { id: "carpenter", name: "Frontier Carpenter", shortName: "Carpenter", icon: <Hammer className="w-6 h-6" />, link: "/carpenter-trail", category: "craft", totalPoints: 15, requirements: mapReqs(carpenterRequirements), description: "Build projects with hand tools and woodworking skills" },
  { id: "preacher", name: "Frontier Preacher", shortName: "Preacher", icon: <Book className="w-6 h-6" />, link: "/preacher-trail", category: "wisdom", totalPoints: 15, requirements: mapReqs(preacherRequirements), description: "Develop devotional and ministry skills" },
  { id: "scrivener", name: "Frontier Scrivener", shortName: "Scrivener", icon: <Scroll className="w-6 h-6" />, link: "/scrivener-trail", category: "wisdom", totalPoints: 15, requirements: mapReqs(scrivenerRequirements), description: "Master writing, calligraphy, and record-keeping" },
  { id: "musician", name: "Frontier Musician", shortName: "Musician", icon: <Music className="w-6 h-6" />, link: "/musician-trail", category: "wisdom", totalPoints: 15, requirements: mapReqs(musicianRequirements), description: "Learn frontier-era music and instruments" },
];

const CATEGORY_STYLES = {
  combat: { bg: "from-red-900/40 to-red-950/60", border: "border-red-600/50", text: "text-red-400", badge: "bg-red-900/50 text-red-300" },
  craft: { bg: "from-orange-900/40 to-orange-950/60", border: "border-orange-600/50", text: "text-orange-400", badge: "bg-orange-900/50 text-orange-300" },
  wisdom: { bg: "from-blue-900/40 to-blue-950/60", border: "border-blue-600/50", text: "text-blue-400", badge: "bg-blue-900/50 text-blue-300" },
  survival: { bg: "from-green-900/40 to-green-950/60", border: "border-green-600/50", text: "text-green-400", badge: "bg-green-900/50 text-green-300" },
};

export default function SkillCards() {
  const [, navigate] = useLocation();
  const { user } = useAuth();

  const { data: skillProgress = {} } = useQuery<Record<string, Record<string, string>>>({
    queryKey: ["skill-progress", user?.id],
    queryFn: async () => {
      const res = await fetch("/api/skill-progress", { credentials: "include" });
      if (!res.ok) return {};
      return res.json();
    },
    enabled: !!user
  });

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

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {SKILLS.map((skill, index) => {
        const completion = getSkillCompletion(skill.id);
        const styles = CATEGORY_STYLES[skill.category];
        const progressPercent = (completion.earnedPoints / skill.totalPoints) * 100;

        return (
          <motion.div
            key={skill.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => navigate(skill.link)}
            className={`
              relative cursor-pointer rounded-xl overflow-hidden
              bg-gradient-to-br ${styles.bg}
              border ${styles.border}
              hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/10
              transition-all duration-300 group
            `}
            data-testid={`skill-card-${skill.id}`}
          >
            {completion.isComplete && (
              <div className="absolute inset-0 bg-green-500/10 pointer-events-none" />
            )}

            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-12 h-12 rounded-xl bg-stone-800/80 flex items-center justify-center ${styles.text} group-hover:scale-110 transition-transform`}>
                  {skill.icon}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${styles.badge} capitalize`}>
                  {skill.category}
                </span>
              </div>

              <h3 className="text-lg font-bold text-white mb-1 group-hover:text-amber-400 transition-colors">
                {skill.name}
              </h3>
              <p className="text-xs text-stone-400 mb-4 line-clamp-2">
                {skill.description}
              </p>

              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-500">Progress</span>
                  <span className={completion.isComplete ? "text-green-400" : "text-amber-400"}>
                    {completion.earnedPoints}/{skill.totalPoints} pts
                  </span>
                </div>
                <div className="h-2 bg-stone-800 rounded-full overflow-hidden">
                  <motion.div 
                    className={`h-full ${completion.isComplete ? "bg-green-500" : "bg-amber-500"}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-500">
                  {completion.completed}/{skill.requirements.length} requirements
                </span>
                
                {completion.isComplete ? (
                  <span className="flex items-center gap-1 text-xs text-green-400 font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Complete
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs text-amber-400 group-hover:translate-x-1 transition-transform">
                    {completion.earnedPoints > 0 ? "Continue" : "Start"}
                    <ChevronRight className="w-4 h-4" />
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}

      {!user && (
        <div className="col-span-full flex items-center justify-center py-8">
          <div className="bg-amber-900/30 text-amber-500 px-6 py-3 rounded-full border border-amber-900/50 text-sm flex items-center gap-2">
            <Lock className="w-4 h-4" />
            <span>Login to track your progress</span>
          </div>
        </div>
      )}
    </div>
  );
}
