import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import { apiRequest } from "@/lib/queryClient";

import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Download, FileText, ArrowRight, Clock, CheckCircle, XCircle, Loader2, Sparkles, Send } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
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
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [ideaForm, setIdeaForm] = useState({
    title: "",
    description: "",
    type: "Skill Activity"
  });
  
  const ideaMutation = useMutation({
    mutationFn: async (data: typeof ideaForm) => {
      const res = await apiRequest("POST", "/api/event-ideas", {
        ...data,
        eventType: data.type,
        targetAudience: "All Members",
        userEmail: user?.email || "anonymous@fcf.org",
        userName: user?.name || "Guest User"
      });
      return res.json();
    },
    onSuccess: () => {
      toast.success("Skill idea submitted successfully!");
      setIdeaForm({ title: "", description: "", type: "Skill Activity" });
    },
    onError: (error: Error) => {
      toast.error("Failed to submit idea: " + error.message);
    }
  });

  const { data: submissions = [], isLoading: submissionsLoading } = useQuery<TrailSubmission[]>({
    queryKey: ["/api/my-trail-submissions"],
    queryFn: async () => {
      const res = await fetch("/api/my-trail-submissions", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user
  });

  const resources = [
    {
      category: "Skill Requirements",
      items: [
        { title: "Frontier Archer", description: "Requirements for the Frontier Archer merit.", file: "/attached_assets/1_1768496336737.pdf", link: "/archer-trail", isSpecial: true },
        { title: "Frontier Blacksmith", description: "Requirements for the Frontier Blacksmith merit.", file: "/attached_assets/2_1768496336736.pdf", link: "/blacksmith-trail", isSpecial: true },
        { title: "Frontier Carpenter", description: "Requirements for the Frontier Carpenter merit.", file: "/attached_assets/FrontierCarpenter-REQ_1768496336736.pdf", link: "/carpenter-trail", isSpecial: true },
        { title: "Frontier Cook", description: "Requirements for the Frontier Cook merit.", file: "/attached_assets/FrontierCook-REQ_1768496336736.pdf", link: "/cook-trail", isSpecial: true },
        { title: "Frontier Hawkman", description: "Requirements for the Frontier Hawkman merit.", file: "/attached_assets/FrontierHawkman-REQ_1768496336735.pdf", link: "/hawkman-trail", isSpecial: true },
        { title: "Frontier Hunter", description: "Requirements for the Frontier Hunter merit.", file: "/attached_assets/FrontierHunter-REQ_1768496336735.pdf", link: "/hunter-trail", isSpecial: true },
        { title: "Frontier Knifeman", description: "Requirements for the Frontier Knifeman merit.", file: "/attached_assets/FrontierKnifeman-REQ_1768496336734.pdf", link: "/knifeman-trail", isSpecial: true },
        { title: "Frontier Musician", description: "Requirements for the Frontier Musician merit.", file: "/attached_assets/FrontierMusician-REQ_1768496336734.pdf", link: "/musician-trail", isSpecial: true },
        { title: "Frontier Preacher", description: "Requirements for the Frontier Preacher merit.", file: "/attached_assets/FrontierPreacher-REQ_1768496333733.pdf", link: "/preacher-trail", isSpecial: true },
        { title: "Frontier Rifleman", description: "Requirements for the Frontier Rifleman merit.", file: "/attached_assets/FrontierRifleman-REQ_1768496336733.pdf", link: "/rifleman-trail", isSpecial: true },
        { title: "Frontier Scrivener", description: "Requirements for the Frontier Scrivener merit.", file: "/attached_assets/FrontierScrivener-REQ_1768496336732.pdf", link: "/scrivener-trail", isSpecial: true },
        { title: "Frontier Skinner", description: "Requirements for the Frontier Skinner merit.", file: "/attached_assets/FrontierSkinner-REQ_1768496336732.pdf", link: "/skinner-trail", isSpecial: true },
        { title: "Frontier Soldier", description: "Requirements for the Frontier Soldier merit.", file: "/attached_assets/FrontierSoldier-REQ_1768496336732.pdf", link: "/soldier-trail", isSpecial: true },
        { title: "Frontier Tradesman", description: "Requirements for the Frontier Tradesman merit.", file: "/attached_assets/FrontierTradesman-REQ_(1)_1768496336731.pdf", link: "/tradesman-trail", isSpecial: true },
        { title: "Frontier Trekker", description: "Requirements for the Frontier Trekker merit.", file: "/attached_assets/FrontierTrekker-REQ_1768496336731.pdf", link: "/trekker-trail", isSpecial: true },
        { title: "Frontier Tribesman", description: "Requirements for the Frontier Tribesman merit.", file: "/attached_assets/FrontierTribesman-REQ_1768496336731.pdf", link: "/tribesman-trail", isSpecial: true },
      ]
    }
  ];

  const filteredResources = resources.map(cat => ({
    ...cat,
    items: cat.items.filter(item => 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(cat => cat.items.length > 0);

  return (
    <AppLayout>
      <section className="relative py-20 bg-background overflow-hidden border-b border-white/5">
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay"
          style={{ backgroundImage: `url(${woodTexture})` }}
        />
        <div className="container mx-auto px-6 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-1">Skills</h1>
          <p className="text-2xl text-amber-400 font-display mb-4">Side Quest</p>
          <p className="text-xl text-gray-400 font-serif max-w-2xl mx-auto">
            Frontier skill requirements to help you grow on the trail.
          </p>
        </div>
      </section>

      <section className="py-16 container mx-auto px-6 min-h-[60vh]">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
              <div className="flex-1 w-full relative">
                <Input 
                  type="text" 
                  placeholder="Search skills..." 
                  className="w-full bg-card border-white/10 text-white pl-12 py-6 text-lg rounded shadow-lg focus:border-primary focus:ring-1 focus:ring-primary"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-6 h-6" />
              </div>
            </div>

            {submissions.length > 0 && (
              <div className="mb-12">
                <h3 className="text-primary font-bold tracking-widest uppercase text-sm mb-6 border-b border-white/10 pb-2">
                  My Trail Submissions
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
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
              </div>
            )}

            <div className="space-y-12">
              {filteredResources.length > 0 ? (
                filteredResources.map((category, idx) => (
                  <div key={idx}>
                    <h3 className="text-primary font-bold tracking-widest uppercase text-sm mb-6 border-b border-white/10 pb-2">
                      {category.category}
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      {category.items.map((item, itemIdx) => (
                        <motion.div 
                          key={itemIdx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: itemIdx * 0.05 }}
                        >
                          {item.isSpecial ? (
                            <Link href={item.link || "/tribesman-trail"}>
                               <Card className="bg-card border-white/5 p-6 hover:border-primary/50 transition-all group h-full flex flex-col cursor-pointer relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-2 bg-primary/20 rounded-bl-lg text-xs font-bold text-primary uppercase tracking-wider">
                                   Interactive
                                </div>
                                <div className="flex items-start justify-between mb-4">
                                  <div className="p-3 bg-secondary/30 rounded text-primary animate-pulse">
                                    <FileText className="w-6 h-6" />
                                  </div>
                                </div>
                                <h4 className="text-xl font-display font-bold text-white mb-2 group-hover:text-primary transition-colors">
                                  {item.title}
                                </h4>
                                <p className="text-sm text-gray-400 font-serif mb-6 flex-grow">
                                  {item.description}
                                </p>
                                <div className="mt-auto text-primary text-sm font-bold uppercase tracking-wider flex items-center gap-2 group-hover:gap-3 transition-all">
                                  Start Trail <ArrowRight className="w-4 h-4" />
                                </div>
                              </Card>
                            </Link>
                          ) : (
                              <Card className="bg-card border-white/5 p-6 hover:border-primary/50 transition-all group h-full flex flex-col">
                                <div className="flex items-start justify-between mb-4">
                                  <div className="p-3 bg-secondary/30 rounded text-primary">
                                    <FileText className="w-6 h-6" />
                                  </div>
                                </div>
                                <h4 className="text-xl font-display font-bold text-white mb-2 group-hover:text-primary transition-colors">
                                  {item.title}
                                </h4>
                                <p className="text-sm text-gray-400 font-serif mb-6 flex-grow">
                                  {item.description}
                                </p>
                              </Card>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20">
                  <p className="text-gray-500 text-lg">No resources found matching "{searchTerm}"</p>
                  <Button 
                    variant="link" 
                    className="text-primary mt-2"
                    onClick={() => setSearchTerm("")}
                  >
                    Clear search
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <Card className="bg-card border-primary/20 sticky top-24">
              <CardHeader>
                <CardTitle className="text-white font-display flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Have a Skill Idea?
                </CardTitle>
                <p className="text-sm text-gray-400 font-serif">
                  Suggest a new skill or activity to the FCF archive.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Skill Name</label>
                  <Input 
                    placeholder="e.g. Frontier Navigation" 
                    className="bg-background border-white/5"
                    value={ideaForm.title}
                    onChange={(e) => setIdeaForm(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Category</label>
                  <select 
                    className="w-full bg-background border border-white/5 rounded-md p-2 text-sm text-white"
                    value={ideaForm.type}
                    onChange={(e) => setIdeaForm(prev => ({ ...prev, type: e.target.value }))}
                  >
                    <option value="Skill Activity">Skill Activity</option>
                    <option value="Frontier Merit">Frontier Merit</option>
                    <option value="Camp Craft">Camp Craft</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Description</label>
                  <textarea 
                    placeholder="Tell us about the skill and what requirements it might have..."
                    className="w-full bg-background border border-white/5 rounded-md p-3 text-sm text-white min-h-[100px] focus:outline-none focus:border-primary transition-colors"
                    value={ideaForm.description}
                    onChange={(e) => setIdeaForm(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase"
                  onClick={() => {
                    if (!ideaForm.title || !ideaForm.description) {
                      toast.error("Please fill in both title and description");
                      return;
                    }
                    ideaMutation.mutate(ideaForm);
                  }}
                  disabled={ideaMutation.isPending}
                >
                  {ideaMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" /> Submit Idea
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}

      </section>
    </AppLayout>
  );
}
