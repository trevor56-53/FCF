import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { advancementMaps } from "@/config/advancementMaps";
import { Award, TrendingUp, CheckCircle2, Trophy, Target, Star } from "lucide-react";

interface TrailProgress {
  key: string;
  title: string;
  theme: string;
  completedCount: number;
  totalCount: number;
  isComplete: boolean;
}

interface MeritProgress {
  key: string;
  title: string;
  completedCount: number;
  totalCount: number;
}

const SKILL_TRAILS = [
  { key: "tribesman-trail", title: "Tribesman", storageKey: "frontierProgress_tribesman-trail", target: 15 },
  { key: "rifleman-trail", title: "Rifleman", storageKey: "frontierProgress_rifleman-trail", target: 15 },
  { key: "scrivener-trail", title: "Scrivener", storageKey: "frontierProgress_scrivener-trail", target: 15 },
  { key: "cook-trail", title: "Cook", storageKey: "frontierProgress_cook-trail", target: 15 },
  { key: "carpenter-trail", title: "Carpenter", storageKey: "frontierProgress_carpenter-trail", target: 15 },
  { key: "blacksmith-trail", title: "Blacksmith", storageKey: "frontierProgress_blacksmith-trail", target: 15 },
  { key: "preacher-trail", title: "Preacher", storageKey: "frontierProgress_preacher-trail", target: 15 },
  { key: "hunter-trail", title: "Hunter", storageKey: "frontierProgress_hunter-trail", target: 15 },
  { key: "skinner-trail", title: "Skinner", storageKey: "frontierProgress_skinner-trail", target: 15 },
  { key: "archer-trail", title: "Archer", storageKey: "frontierProgress_archer-trail", target: 15 },
  { key: "hawkman-trail", title: "Hawkman", storageKey: "frontierProgress_hawkman-trail", target: 15 },
  { key: "trekker-trail", title: "Trekker", storageKey: "frontierProgress_trekker-trail", target: 15 },
  { key: "knifeman-trail", title: "Knifeman", storageKey: "frontierProgress_knifeman-trail", target: 15 },
  { key: "soldier-trail", title: "Soldier", storageKey: "frontierProgress_soldier-trail", target: 15 },
  { key: "musician-trail", title: "Musician", storageKey: "frontierProgress_musician-trail", target: 15 },
  { key: "tradesman-trail", title: "Tradesman", storageKey: "frontierProgress_tradesman-trail", target: 15 },
];

export function AchievementsProgress() {
  const [, navigate] = useLocation();
  const [advancementProgress, setAdvancementProgress] = useState<TrailProgress[]>([]);
  const [meritProgress, setMeritProgress] = useState<MeritProgress[]>([]);
  const [totalCompleted, setTotalCompleted] = useState(0);
  const [totalRequirements, setTotalRequirements] = useState(0);

  useEffect(() => {
    const advProgress: TrailProgress[] = [];
    let allCompleted = 0;
    let allTotal = 0;

    Object.entries(advancementMaps).forEach(([key, map]) => {
      const storageKey = `fcf_${key}_progress_v2`;
      const saved = localStorage.getItem(storageKey);
      let completedItems: string[] = [];
      try {
        completedItems = saved ? JSON.parse(saved) : [];
        if (!Array.isArray(completedItems)) completedItems = [];
      } catch {
        completedItems = [];
      }
      
      let totalSubItems = 0;
      map.steps.forEach(step => {
        totalSubItems += step.subItems.length;
      });

      const completedCount = completedItems.length;
      const isComplete = completedCount >= totalSubItems;

      advProgress.push({
        key,
        title: map.title,
        theme: map.theme,
        completedCount,
        totalCount: totalSubItems,
        isComplete
      });

      allCompleted += completedCount;
      allTotal += totalSubItems;
    });

    setAdvancementProgress(advProgress);

    const skillProg: MeritProgress[] = [];
    SKILL_TRAILS.forEach(trail => {
      const saved = localStorage.getItem(trail.storageKey);
      let completedCount = 0;
      try {
        if (saved) {
          const progressObj = JSON.parse(saved);
          if (typeof progressObj === 'object' && progressObj !== null) {
            completedCount = Object.values(progressObj).filter((status: any) => status === 'completed').length;
          }
        }
      } catch {
        completedCount = 0;
      }
      
      if (completedCount > 0) {
        skillProg.push({
          key: trail.key,
          title: trail.title,
          completedCount,
          totalCount: trail.target
        });
        allCompleted += completedCount;
        allTotal += trail.target;
      }
    });

    setMeritProgress(skillProg);
    setTotalCompleted(allCompleted);
    setTotalRequirements(allTotal);
  }, []);

  const overallPercent = totalRequirements > 0 ? Math.round((totalCompleted / totalRequirements) * 100) : 0;
  const completedTrails = advancementProgress.filter(t => t.isComplete).length;
  const completedMeritBadges = meritProgress.filter(m => m.completedCount >= m.totalCount).length;

  return (
    <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90 col-span-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-900/30 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <CardTitle className="text-amber-100">Skills & Progress</CardTitle>
              <p className="text-sm text-stone-400 mt-1">Your FCF advancement journey</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-amber-400">{overallPercent}%</div>
            <p className="text-xs text-stone-500">Overall Progress</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-stone-800/50 rounded-lg p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span className="text-2xl font-bold text-white">{completedTrails}</span>
            </div>
            <p className="text-xs text-stone-400">Trails Complete</p>
          </div>
          <div className="bg-stone-800/50 rounded-lg p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Award className="w-4 h-4 text-amber-500" />
              <span className="text-2xl font-bold text-white">{completedMeritBadges}</span>
            </div>
            <p className="text-xs text-stone-400">Skills Complete</p>
          </div>
          <div className="bg-stone-800/50 rounded-lg p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Target className="w-4 h-4 text-blue-400" />
              <span className="text-2xl font-bold text-white">{totalCompleted}</span>
            </div>
            <p className="text-xs text-stone-400">Steps Completed</p>
          </div>
          <div className="bg-stone-800/50 rounded-lg p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-2xl font-bold text-white">{meritProgress.length}</span>
            </div>
            <p className="text-xs text-stone-400">Trails Started</p>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-medium text-amber-200 uppercase tracking-wider">Main Advancement</h4>
          <div className="grid gap-3">
            {advancementProgress.map(trail => {
              const percent = trail.totalCount > 0 ? Math.round((trail.completedCount / trail.totalCount) * 100) : 0;
              return (
                <div 
                  key={trail.key} 
                  className="bg-stone-800/30 rounded-lg p-4 cursor-pointer hover:bg-stone-800/50 transition-colors"
                  onClick={() => navigate(`/trail?map=${trail.key}`)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white">{trail.title}</span>
                      <Badge variant="outline" className="text-xs border-stone-600 text-stone-400">
                        {trail.theme}
                      </Badge>
                      {trail.isComplete && (
                        <Badge className="bg-green-600 text-white text-xs">Complete</Badge>
                      )}
                    </div>
                    <span className="text-sm text-stone-400">
                      {trail.completedCount} / {trail.totalCount}
                    </span>
                  </div>
                  <div className="h-2 bg-stone-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${trail.isComplete ? 'bg-green-500' : 'bg-amber-500'}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {meritProgress.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-amber-200 uppercase tracking-wider">Skills Progress</h4>
            <div className="grid md:grid-cols-2 gap-3">
              {meritProgress.map(merit => {
                const percent = merit.totalCount > 0 ? Math.round((merit.completedCount / merit.totalCount) * 100) : 0;
                const isComplete = merit.completedCount >= merit.totalCount;
                return (
                  <div 
                    key={merit.key} 
                    className="bg-stone-800/30 rounded-lg p-3 cursor-pointer hover:bg-stone-800/50 transition-colors"
                    onClick={() => navigate(`/${merit.key}`)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{merit.title}</span>
                        {isComplete && (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        )}
                      </div>
                      <span className="text-xs text-stone-400">
                        {merit.completedCount} / {merit.totalCount}
                      </span>
                    </div>
                    <div className="h-1.5 bg-stone-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${isComplete ? 'bg-green-500' : 'bg-blue-500'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {meritProgress.length === 0 && (
          <div className="text-center py-4 text-stone-500">
            <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Start a skill trail to track your progress here</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
