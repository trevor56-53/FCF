import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import Layout from "@/components/layout";
import ProtectedPage from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Trash2, CheckCircle2, XCircle, Clock, Trophy, Star, Map } from "lucide-react";
import { TrappersBrigadeMap } from "@/components/TrappersBrigadeMap";

type ServiceEntry = {
  id: number;
  userId: string;
  date: string;
  hours: number;
  points: number;
  description: string;
  category: string;
  status: "pending" | "approved" | "denied";
  verifiedByUserId: string | null;
  verifiedAt: string | null;
  createdAt: string;
};

type Summary = {
  totals: {
    approvedHours: number;
    approvedPoints: number;
    pendingHours: number;
    pendingPoints: number;
  };
  trappers: {
    level: string;
    nextAt: number;
  };
};

export default function ServiceTracker() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    hours: "",
    points: "",
    description: "",
    category: "Service",
  });

  const { data: entriesData, isLoading: entriesLoading } = useQuery<{ entries: ServiceEntry[] }>({
    queryKey: ["/api/service/entries"],
    enabled: !!user,
  });

  const { data: summary, isLoading: summaryLoading } = useQuery<Summary>({
    queryKey: ["/api/service/summary"],
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await fetch("/api/service/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          hours: Number(data.hours || 0),
          points: Number(data.points || 0),
        }),
      });
      if (!res.ok) throw new Error("Failed to create entry");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service/entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/service/summary"] });
      setForm((f) => ({ ...f, hours: "", points: "", description: "" }));
      toast({ title: "Entry saved", description: "Your service entry has been logged." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save entry", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/service/entries/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete entry");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service/entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/service/summary"] });
      toast({ title: "Entry deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete entry", variant: "destructive" });
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async ({ id, decision }: { id: number; decision: "approved" | "denied" }) => {
      const res = await fetch(`/api/service/entries/${id}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      if (!res.ok) throw new Error("Failed to verify entry");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service/entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/service/summary"] });
      toast({ title: "Entry verified" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to verify entry", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.description.trim()) {
      toast({ title: "Error", description: "Description is required", variant: "destructive" });
      return;
    }
    createMutation.mutate(form);
  };

  const entries = entriesData?.entries || [];
  const totals = summary?.totals;
  const trappers = summary?.trappers;

  const progress = useMemo(() => {
    if (!trappers || !totals) return null;
    const approved = Number(totals.approvedPoints || 0);
    const nextAt = Number(trappers.nextAt || 0);
    if (!nextAt) return { pct: 0, label: "" };
    const pct = Math.max(0, Math.min(100, Math.round((approved / nextAt) * 100)));
    return { pct, label: `${approved} / ${nextAt} points` };
  }, [totals, trappers]);

  const canVerify = user && user.role >= 3;
  const isLoading = entriesLoading || summaryLoading;

  return (
    <ProtectedPage requiredFeature="SERVICE_LOG_SELF">
      <Layout>
        <div className="max-w-4xl mx-auto px-4 py-12">
          <h1 className="font-cinzel text-3xl text-amber-100 mb-6">Service Tracker</h1>

          <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90 mb-6">
            <CardHeader>
              <CardTitle className="text-amber-100 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                Service Hours & Advancement
              </CardTitle>
              <CardDescription className="text-stone-400">
                Service hours are a required part of FCF advancement. Your service is tracked through the Trappers Brigade.
                Some advancement steps cannot be approved until you have the required Trappers Brigade status.
              </CardDescription>
            </CardHeader>
          </Card>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            </div>
          ) : (
            <>
              {summary && (
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                    <CardHeader>
                      <CardTitle className="text-amber-100 text-lg">Your Totals</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-stone-300">
                      <div className="flex justify-between">
                        <span>Approved Hours:</span>
                        <span className="font-semibold text-green-400" data-testid="text-approved-hours">{totals?.approvedHours || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Approved Points:</span>
                        <span className="font-semibold text-green-400" data-testid="text-approved-points">{totals?.approvedPoints || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Pending Hours:</span>
                        <span className="font-semibold text-yellow-400" data-testid="text-pending-hours">{totals?.pendingHours || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Pending Points:</span>
                        <span className="font-semibold text-yellow-400" data-testid="text-pending-points">{totals?.pendingPoints || 0}</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                    <CardHeader>
                      <CardTitle className="text-amber-100 text-lg flex items-center gap-2">
                        <Star className="w-5 h-5 text-amber-500" />
                        Trappers Brigade Status
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-xl font-semibold text-amber-200 mb-3" data-testid="text-trappers-level">{trappers?.level}</div>
                      {progress && (
                        <>
                          <div className="text-sm text-stone-400 mb-2" data-testid="text-trappers-progress">{progress.label}</div>
                          <div className="h-3 bg-stone-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-amber-600 to-amber-500 transition-all duration-500"
                              style={{ width: `${progress.pct}%` }}
                              data-testid="progress-trappers-bar"
                            />
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Trappers Brigade Trail Map */}
              <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90 mb-6">
                <CardHeader>
                  <CardTitle className="text-amber-100 flex items-center gap-2">
                    <Map className="w-5 h-5 text-amber-500" />
                    Trappers Brigade Trail
                  </CardTitle>
                  <CardDescription className="text-stone-400">
                    Click on each camp to see your progress. Complete service hours to advance along the trail.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <TrappersBrigadeMap 
                    approvedPoints={totals?.approvedPoints || 0}
                    currentLevel={trappers?.level || "Starting Out"}
                    nextAt={trappers?.nextAt || 20}
                  />
                </CardContent>
              </Card>

              <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90 mb-6">
                <CardHeader>
                  <CardTitle className="text-amber-100 flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Add Service Entry
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="grid gap-4">
                    <div className="grid md:grid-cols-4 gap-4">
                      <div>
                        <Label className="text-stone-300">Date</Label>
                        <Input
                          type="date"
                          value={form.date}
                          onChange={(e) => setForm({ ...form, date: e.target.value })}
                          className="bg-stone-800 border-stone-700 text-stone-100"
                          data-testid="input-service-date"
                        />
                      </div>
                      <div>
                        <Label className="text-stone-300">Hours</Label>
                        <Input
                          type="number"
                          step="0.5"
                          min="0"
                          value={form.hours}
                          onChange={(e) => setForm({ ...form, hours: e.target.value })}
                          className="bg-stone-800 border-stone-700 text-stone-100"
                          data-testid="input-service-hours"
                        />
                      </div>
                      <div>
                        <Label className="text-stone-300">Points</Label>
                        <Input
                          type="number"
                          step="1"
                          min="0"
                          value={form.points}
                          onChange={(e) => setForm({ ...form, points: e.target.value })}
                          className="bg-stone-800 border-stone-700 text-stone-100"
                          data-testid="input-service-points"
                        />
                      </div>
                      <div>
                        <Label className="text-stone-300">Category</Label>
                        <Input
                          value={form.category}
                          onChange={(e) => setForm({ ...form, category: e.target.value })}
                          className="bg-stone-800 border-stone-700 text-stone-100"
                          data-testid="input-service-category"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-stone-300">Description</Label>
                      <Input
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        placeholder="What did you do?"
                        className="bg-stone-800 border-stone-700 text-stone-100"
                        data-testid="input-service-description"
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={createMutation.isPending}
                      className="w-full md:w-auto bg-amber-700 hover:bg-amber-600 text-white"
                      data-testid="button-save-service"
                    >
                      {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Save Entry
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                <CardHeader>
                  <CardTitle className="text-amber-100">Recent Entries</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {entries.length === 0 ? (
                    <p className="text-stone-500 text-center py-4">No service entries yet. Add your first one above!</p>
                  ) : (
                    entries.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-start justify-between gap-4 p-4 bg-stone-800/50 rounded-lg border border-stone-700"
                        data-testid={`service-entry-${entry.id}`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-amber-200">{entry.date}</span>
                            <Badge
                              variant="outline"
                              className={
                                entry.status === "approved"
                                  ? "border-green-600 text-green-400"
                                  : entry.status === "denied"
                                  ? "border-red-600 text-red-400"
                                  : "border-yellow-600 text-yellow-400"
                              }
                            >
                              {entry.status === "approved" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                              {entry.status === "denied" && <XCircle className="w-3 h-3 mr-1" />}
                              {entry.status === "pending" && <Clock className="w-3 h-3 mr-1" />}
                              {entry.status.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-stone-300">{entry.description}</p>
                          <p className="text-sm text-stone-500">
                            Hours: {entry.hours} | Points: {entry.points} | Category: {entry.category}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {entry.status === "pending" && (
                            <>
                              {canVerify && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-green-700 text-green-400 hover:bg-green-900/30"
                                    onClick={() => verifyMutation.mutate({ id: entry.id, decision: "approved" })}
                                    disabled={verifyMutation.isPending}
                                    data-testid={`button-approve-${entry.id}`}
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-red-700 text-red-400 hover:bg-red-900/30"
                                    onClick={() => verifyMutation.mutate({ id: entry.id, decision: "denied" })}
                                    disabled={verifyMutation.isPending}
                                    data-testid={`button-deny-${entry.id}`}
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </Button>
                                </>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-stone-700 text-stone-400 hover:bg-stone-800"
                                onClick={() => deleteMutation.mutate(entry.id)}
                                disabled={deleteMutation.isPending}
                                data-testid={`button-delete-${entry.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </Layout>
    </ProtectedPage>
  );
}
