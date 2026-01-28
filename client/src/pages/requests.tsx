import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, XCircle, Clock, FileText, User, Calendar } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface ChangeRequest {
  id: number;
  userId: number;
  userName: string;
  scopeType: string;
  scopeId: string;
  changeType: string;
  description: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy: number | null;
  reviewedAt: string | null;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-600",
  approved: "bg-green-600",
  rejected: "bg-red-600"
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  pending: <Clock className="w-4 h-4" />,
  approved: <CheckCircle className="w-4 h-4" />,
  rejected: <XCircle className="w-4 h-4" />
};

export default function RequestsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const canReview = user && user.role >= 3;

  const { data: requests = [], isLoading } = useQuery<ChangeRequest[]>({
    queryKey: ["change-requests"],
    queryFn: async () => {
      const res = await fetch("/api/change-requests", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const reviewMutation = useMutation({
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
      queryClient.invalidateQueries({ queryKey: ["change-requests"] });
      toast({ title: "Request Updated", description: "The request has been reviewed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to review request.", variant: "destructive" });
    }
  });

  const pendingRequests = requests.filter(r => r.status === "pending");
  const reviewedRequests = requests.filter(r => r.status !== "pending");

  return (
    <ProtectedPage requiredFeature="OUTPOST_TOOLS">
      <AppLayout>
        <div className="container mx-auto px-6 py-12">
          <div className="mb-8">
            <h1 className="text-3xl font-cinzel font-bold text-amber-100 mb-2">Requests & Activity</h1>
            <p className="text-stone-400">View and manage all pending requests and activity</p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            </div>
          ) : requests.length === 0 ? (
            <Card className="border-stone-700 bg-stone-900/50">
              <CardContent className="py-12 text-center">
                <FileText className="w-12 h-12 text-stone-600 mx-auto mb-4" />
                <p className="text-stone-400">No requests found</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {pendingRequests.length > 0 && (
                <div>
                  <h2 className="text-xl font-display font-bold text-amber-200 mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Pending Requests ({pendingRequests.length})
                  </h2>
                  <div className="grid gap-4">
                    {pendingRequests.map((request) => (
                      <Card key={request.id} className="border-yellow-700/30 bg-stone-900/50">
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-lg text-white">{request.changeType}</CardTitle>
                              <p className="text-sm text-stone-400 flex items-center gap-1 mt-1">
                                <User className="w-3 h-3" /> {request.userName}
                              </p>
                            </div>
                            <Badge className={`${STATUS_COLORS[request.status]} flex items-center gap-1`}>
                              {STATUS_ICONS[request.status]}
                              {request.status}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-stone-300 mb-3">{request.description}</p>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-stone-500 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(request.createdAt).toLocaleDateString()}
                            </p>
                            {canReview && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-green-700 text-green-400 hover:bg-green-900/30"
                                  onClick={() => reviewMutation.mutate({ id: request.id, action: "approved" })}
                                  disabled={reviewMutation.isPending}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" /> Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-red-700 text-red-400 hover:bg-red-900/30"
                                  onClick={() => reviewMutation.mutate({ id: request.id, action: "rejected" })}
                                  disabled={reviewMutation.isPending}
                                >
                                  <XCircle className="w-4 h-4 mr-1" /> Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {reviewedRequests.length > 0 && (
                <div>
                  <h2 className="text-xl font-display font-bold text-stone-400 mb-4">
                    Reviewed Requests ({reviewedRequests.length})
                  </h2>
                  <div className="grid gap-4">
                    {reviewedRequests.map((request) => (
                      <Card key={request.id} className="border-stone-700 bg-stone-900/30 opacity-75">
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-lg text-stone-300">{request.changeType}</CardTitle>
                              <p className="text-sm text-stone-500 flex items-center gap-1 mt-1">
                                <User className="w-3 h-3" /> {request.userName}
                              </p>
                            </div>
                            <Badge className={`${STATUS_COLORS[request.status]} flex items-center gap-1`}>
                              {STATUS_ICONS[request.status]}
                              {request.status}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-stone-400 mb-2">{request.description}</p>
                          <p className="text-xs text-stone-600">
                            {new Date(request.createdAt).toLocaleDateString()}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </AppLayout>
    </ProtectedPage>
  );
}
