import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { useAuth } from "@/hooks/use-auth";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle, XCircle, LayoutGrid, GitBranch, ChevronRight, Users, Crosshair, Target, Utensils, Hammer, Book, Scroll, Music } from "lucide-react";
import SkillTree from "@/components/SkillTree";
import SkillCards from "@/components/SkillCards";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

interface TrailSubmission {
  id: number;
  trailId: string;
  trailTitle: string;
  pointsEarned: number;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  reviewedAt: string | null;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-600",
  approved: "bg-green-600",
  rejected: "bg-red-600"
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  pending: <Clock className="w-3 h-3" />,
  approved: <CheckCircle className="w-3 h-3" />,
  rejected: <XCircle className="w-3 h-3" />
};

export default function Resources() {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<"tree" | "cards">("tree");
  
  const { data: submissions = [], isLoading: submissionsLoading } = useQuery<TrailSubmission[]>({
    queryKey: ["/api/my-trail-submissions"],
    queryFn: async () => {
      const res = await fetch("/api/my-trail-submissions", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user
  });

  return (
    <ProtectedPage title="Skills Access" description="Login to access the skill tree and track your progress.">
    <AppLayout>
      {/* Hero */}
      <section className="relative py-16 bg-background overflow-hidden border-b border-white/5">
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay"
          style={{ backgroundImage: `url(${woodTexture})` }}
        />
        <div className="container mx-auto px-6 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-1">Skill Tree</h1>
          <p className="text-2xl text-amber-400 font-display mb-4">Side Quest</p>
          <p className="text-lg text-gray-400 font-serif max-w-2xl mx-auto">
            Master frontier skills and unlock new abilities on your journey.
          </p>
        </div>
      </section>

      {/* View Toggle */}
      <section className="container mx-auto px-6 pt-6">
        <div className="flex justify-center">
          <div className="inline-flex bg-stone-800 rounded-lg p-1 border border-stone-700">
            <button
              onClick={() => setViewMode("tree")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                viewMode === "tree" 
                  ? "bg-amber-600 text-white shadow-md" 
                  : "text-stone-400 hover:text-white hover:bg-stone-700"
              }`}
              data-testid="toggle-tree-view"
            >
              <GitBranch className="w-4 h-4" />
              Skill Tree
            </button>
            <button
              onClick={() => setViewMode("cards")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                viewMode === "cards" 
                  ? "bg-amber-600 text-white shadow-md" 
                  : "text-stone-400 hover:text-white hover:bg-stone-700"
              }`}
              data-testid="toggle-cards-view"
            >
              <LayoutGrid className="w-4 h-4" />
              Card View
            </button>
          </div>
        </div>
      </section>

      {/* Skill View */}
      <section className="py-6 container mx-auto px-6">
        {viewMode === "tree" ? <SkillTree /> : <SkillCards />}
      </section>

      {/* Submissions */}
      {submissions.length > 0 && (
        <section className="py-8 container mx-auto px-6">
          <h3 className="text-primary font-bold tracking-widest uppercase text-sm mb-6 border-b border-white/10 pb-2">
            My Skill Submissions
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {submissions.map((submission) => (
              <Card key={submission.id} className="bg-card border-white/10 p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-display font-bold text-white">{submission.trailTitle}</h4>
                  <Badge className={`${STATUS_COLORS[submission.status]} flex items-center gap-1 text-xs`}>
                    {STATUS_ICONS[submission.status]}
                    {submission.status}
                  </Badge>
                </div>
                <p className="text-sm text-gray-400 mb-2">{submission.pointsEarned} points earned</p>
                <p className="text-xs text-gray-500">
                  Submitted {new Date(submission.createdAt).toLocaleDateString()}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}
    </AppLayout>
    </ProtectedPage>
  );
}
