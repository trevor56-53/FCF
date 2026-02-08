import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, CheckCircle, XCircle, Clock, FileText, User, Calendar, Award, ClipboardList, Heart, Lightbulb } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface PendingItem {
  id: string;
  type: string;
  category: string;
  userName: string;
  userId: string;
  description: string;
  details: any;
  createdAt: string;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  "Trail Completion": <Award className="w-5 h-5 text-amber-500" />,
  "Service Entry": <ClipboardList className="w-5 h-5 text-green-500" />,
  "Mentor Application": <Heart className="w-5 h-5 text-pink-500" />,
  "Event Idea": <Lightbulb className="w-5 h-5 text-yellow-500" />,
  "Change Request": <FileText className="w-5 h-5 text-blue-500" />
};

const CATEGORY_COLORS: Record<string, string> = {
  "Trail Completion": "border-amber-700/30 bg-amber-900/10",
  "Service Entry": "border-green-700/30 bg-green-900/10",
  "Mentor Application": "border-pink-700/30 bg-pink-900/10",
  "Event Idea": "border-yellow-700/30 bg-yellow-900/10",
  "Change Request": "border-blue-700/30 bg-blue-900/10"
};

export default function RequestsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const canReview = user && user.role >= 3;

  const { data: pendingItems = [], isLoading } = useQuery<PendingItem[]>({
    queryKey: ["all-pending-requests"],
    queryFn: async () => {
      const res = await fetch("/api/all-pending-requests", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const reviewChangeMutation = useMutation({
    mutationFn: async ({ id, action }: { id: number; action: "approved" | "rejected" }) => {
      const res = await fetch(`/api/change-requests/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action })
      });
      if (!res.ok) throw new Error("Failed to review request");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-pending-requests"] });
      toast({ title: "Request Updated", description: "The request has been reviewed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to review request.", variant: "destructive" });
    }
  });

  const reviewServiceMutation = useMutation({
    mutationFn: async ({ id, action }: { id: number; action: "approved" | "denied" }) => {
      const res = await fetch(`/api/service/entries/${id}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ decision: action })
      });
      if (!res.ok) throw new Error("Failed to verify service entry");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-pending-requests"] });
      toast({ title: "Service Entry Updated", description: "The service entry has been reviewed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to verify service entry.", variant: "destructive" });
    }
  });

  const reviewMentorMutation = useMutation({
    mutationFn: async ({ userId, action }: { userId: string; action: "approve" | "deny" }) => {
      const endpoint = action === "approve" 
        ? `/api/admin/mentorship/approve/${userId}`
        : `/api/admin/mentorship/deny/${userId}`;
      const res = await fetch(endpoint, {
        method: "POST",
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to review mentor application");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-pending-requests"] });
      toast({ title: "Mentor Application Updated", description: "The application has been reviewed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to review mentor application.", variant: "destructive" });
    }
  });

  const handleApprove = (item: PendingItem) => {
    if (item.type === "change_request") {
      reviewChangeMutation.mutate({ id: item.details.requestId, action: "approved" });
    } else if (item.type === "service_entry") {
      reviewServiceMutation.mutate({ id: item.details.entryId, action: "approved" });
    } else if (item.type === "mentor_application") {
      reviewMentorMutation.mutate({ userId: item.userId, action: "approve" });
    }
  };

  const handleReject = (item: PendingItem) => {
    if (item.type === "change_request") {
      reviewChangeMutation.mutate({ id: item.details.requestId, action: "rejected" });
    } else if (item.type === "service_entry") {
      reviewServiceMutation.mutate({ id: item.details.entryId, action: "denied" });
    } else if (item.type === "mentor_application") {
      reviewMentorMutation.mutate({ userId: item.userId, action: "deny" });
    }
  };

  const categories = ["All", "Trail Completion", "Service Entry", "Mentor Application", "Event Idea"];
  const getCategoryCount = (cat: string) => {
    if (cat === "All") return pendingItems.length;
    return pendingItems.filter(i => i.category === cat).length;
  };

  const isPending = reviewChangeMutation.isPending || reviewServiceMutation.isPending || reviewMentorMutation.isPending;

  return (
    <ProtectedPage requiredFeature="OUTPOST_TOOLS">
      <AppLayout>
        <div className="container mx-auto px-6 py-12">
          <div className="mb-8">
            <h1 className="text-3xl font-cinzel font-bold text-amber-100 mb-2">Requests & Activity</h1>
            <p className="text-stone-400">View and manage all pending approvals</p>
            <div className="flex gap-2 mt-4 flex-wrap">
              {categories.map(cat => {
                const count = getCategoryCount(cat);
                if (count === 0 && cat !== "All") return null;
                return (
                  <Badge 
                    key={cat} 
                    variant="outline" 
                    className="border-stone-600 text-stone-300"
                  >
                    {cat}: {count}
                  </Badge>
                );
              })}
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            </div>
          ) : pendingItems.length === 0 ? (
            <Card className="border-stone-700 bg-stone-900/50">
              <CardContent className="py-12 text-center">
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <p className="text-stone-300 text-lg font-medium">All caught up!</p>
                <p className="text-stone-500">No pending requests or approvals</p>
              </CardContent>
            </Card>
          ) : (
            <Tabs defaultValue="All" className="space-y-6">
              <TabsList className="bg-stone-800/50 border border-stone-700">
                {categories.map(cat => {
                  const count = getCategoryCount(cat);
                  if (count === 0 && cat !== "All") return null;
                  return (
                    <TabsTrigger 
                      key={cat} 
                      value={cat}
                      className="data-[state=active]:bg-amber-900/50 data-[state=active]:text-amber-200"
                    >
                      {cat} {count > 0 && `(${count})`}
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              {categories.map(cat => (
                <TabsContent key={cat} value={cat} className="space-y-4">
                  {pendingItems
                    .filter(item => cat === "All" || item.category === cat)
                    .map((item) => (
                      <Card 
                        key={item.id} 
                        className={`${CATEGORY_COLORS[item.category] || "border-stone-700"} bg-stone-900/50`}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                              {CATEGORY_ICONS[item.category] || <FileText className="w-5 h-5" />}
                              <div>
                                <CardTitle className="text-lg text-white">{item.category}</CardTitle>
                                <p className="text-sm text-stone-400 flex items-center gap-1 mt-1">
                                  <User className="w-3 h-3" /> {item.userName}
                                </p>
                              </div>
                            </div>
                            <Badge className="bg-yellow-600 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Pending
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-stone-300 mb-3">{item.description}</p>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-stone-500 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(item.createdAt).toLocaleDateString()}
                            </p>
                            {canReview && item.type !== "event_idea" && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-green-700 text-green-400 hover:bg-green-900/30"
                                  onClick={() => handleApprove(item)}
                                  disabled={isPending}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" /> Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-red-700 text-red-400 hover:bg-red-900/30"
                                  onClick={() => handleReject(item)}
                                  disabled={isPending}
                                >
                                  <XCircle className="w-4 h-4 mr-1" /> Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </TabsContent>
              ))}
            </Tabs>
          )}
        </div>
      </AppLayout>
    </ProtectedPage>
  );
}
