import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { advancementMaps } from "@/config/advancementMaps";
import { Award, TrendingUp, CheckCircle2, Trophy, Target, Star, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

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
  { key: "tribesman-trail", title: "Tribesman", target: 15 },
  { key: "rifleman-trail", title: "Rifleman", target: 15 },
  { key: "scrivener-trail", title: "Scrivener", target: 15 },
  { key: "cook-trail", title: "Cook", target: 15 },
  { key: "carpenter-trail", title: "Carpenter", target: 15 },
  { key: "blacksmith-trail", title: "Blacksmith", target: 15 },
  { key: "preacher-trail", title: "Preacher", target: 15 },
  { key: "hunter-trail", title: "Hunter", target: 15 },
  { key: "skinner-trail", title: "Skinner", target: 15 },
  { key: "archer-trail", title: "Archer", target: 15 },
  { key: "hawkman-trail", title: "Hawkman", target: 15 },
  { key: "trekker-trail", title: "Trekker", target: 15 },
  { key: "knifeman-trail", title: "Knifeman", target: 15 },
  { key: "soldier-trail", title: "Soldier", target: 15 },
  { key: "musician-trail", title: "Musician", target: 15 },
  { key: "tradesman-trail", title: "Tradesman", target: 15 },
];

export function AchievementsProgress() {
  const [, navigate] = useLocation();
  const { user } = useAuth();

  // Fetch all trail progress from database
  const { data: allProgress, isLoading } = useQuery<Record<string, string[]>>({
    queryKey: ["trail-progress", user?.id],
    queryFn: async () => {
      const res = await fetch("/api/trail-progress", { credentials: "include" });
      if (!res.ok) return {};
      return res.json();
    },
    enabled: !!user
  });

  // Fetch skill trail progress from database
  const { data: skillProgress } = useQuery<Record<string, Record<string, string>>>({
    queryKey: ["skill-trail-progress", user?.id],
    queryFn: async () => {
      const res = await fetch("/api/skill-progress", { credentials: "include" });
      if (!res.ok) return {};
      return res.json();
    },
    enabled: !!user
  });

  // Calculate main advancement progress
  const advancementProgress: TrailProgress[] = Object.entries(advancementMaps).map(([key, map]) => {
    const completedItems = allProgress?.[key] || [];
    
    let totalSubItems = 0;
    map.steps.forEach(step => {
      totalSubItems += step.subItems.length;
    });

    const completedCount = completedItems.length;
    const isComplete = completedCount >= totalSubItems;

    return {
      key,
      title: map.title,
      theme: map.theme,
      completedCount,
      totalCount: totalSubItems,
      isComplete
    };
  });

  // Calculate skill trail progress
  const meritProgress: MeritProgress[] = SKILL_TRAILS.map(trail => {
    const trailData = skillProgress?.[trail.key] || {};
    const completedCount = Object.values(trailData).filter((status: string) => status === 'completed').length;
    
    return {
      key: trail.key,
      title: trail.title,
      completedCount,
      totalCount: trail.target
    };
  }).filter(m => m.completedCount > 0);

  // Calculate totals
  const totalCompleted = advancementProgress.reduce((sum, t) => sum + t.completedCount, 0) + 
                         meritProgress.reduce((sum, m) => sum + m.completedCount, 0);
  const totalRequirements = advancementProgress.reduce((sum, t) => sum + t.totalCount, 0) + 
                            meritProgress.reduce((sum, m) => sum + m.totalCount, 0);
  
  const overallPercent = totalRequirements > 0 ? Math.round((totalCompleted / totalRequirements) * 100) : 0;
  const completedTrails = advancementProgress.filter(t => t.isComplete).length;
  const completedMeritBadges = meritProgress.filter(m => m.completedCount >= m.totalCount).length;

  if (isLoading) {
    return (
      <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90 col-span-full">
        <CardContent className="py-12 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90 col-span-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-900/30 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <CardTitle className="text-amber-100">Trail of the Grizzly <span className="text-amber-400 text-base">(Main Story)</span></CardTitle>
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
          <h4 className="text-sm font-medium text-amber-200 uppercase tracking-wider">Trail of the Grizzly <span className="text-amber-400">(Main Story)</span></h4>
          <div className="grid gap-3">
            {advancementProgress.map(trail => {
              const percent = trail.totalCount > 0 ? Math.round((trail.completedCount / trail.totalCount) * 100) : 0;
              return (
                <div 
                  key={trail.key} 
                  className="bg-stone-800/30 rounded-lg p-4 cursor-pointer hover:bg-stone-800/50 transition-colors"
                  onClick={() => navigate(`/trail?map=${trail.key}`)}
                  data-testid={`trail-progress-${trail.key}`}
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
            <h4 className="text-sm font-medium text-amber-200 uppercase tracking-wider">Skills <span className="text-amber-400">(Side Quest)</span></h4>
            <div className="grid md:grid-cols-2 gap-3">
              {meritProgress.map(merit => {
                const percent = merit.totalCount > 0 ? Math.round((merit.completedCount / merit.totalCount) * 100) : 0;
                const isComplete = merit.completedCount >= merit.totalCount;
                return (
                  <div 
                    key={merit.key} 
                    className="bg-stone-800/30 rounded-lg p-3 cursor-pointer hover:bg-stone-800/50 transition-colors"
                    onClick={() => navigate(`/${merit.key}`)}
                    data-testid={`skill-progress-${merit.key}`}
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
