import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
    hours: "",
    description: "",
    category: "Service",
  });

  const categoryOptions = ["Service", "Community", "Outpost", "Church"];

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
          date: new Date().toISOString().slice(0, 10),
          hours: Number(data.hours || 0),
          points: 0,
        }),
      });
      if (!res.ok) throw new Error("Failed to create entry");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service/entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/service/summary"] });
      setForm({ hours: "", description: "", category: "Service" });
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

  const handleNumberPad = (num: string) => {
    if (num === "C") {
      setForm({ ...form, hours: "" });
    } else if (num === "←") {
      setForm({ ...form, hours: form.hours.slice(0, -1) });
    } else if (num === ".") {
      if (!form.hours.includes(".")) {
        setForm({ ...form, hours: form.hours + "." });
      }
    } else {
      if (form.hours.length < 4) {
        setForm({ ...form, hours: form.hours + num });
      }
    }
  };

  const handleDescriptionChange = (value: string) => {
    const words = value.trim().split(/\s+/);
    if (words.length <= 10 || value.length < form.description.length) {
      setForm({ ...form, description: value });
    }
  };

  const getWordCount = () => {
    if (!form.description.trim()) return 0;
    return form.description.trim().split(/\s+/).length;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.description.trim()) {
      toast({ title: "Error", description: "Description is required", variant: "destructive" });
      return;
    }
    if (!form.hours || Number(form.hours) <= 0) {
      toast({ title: "Error", description: "Please enter hours", variant: "destructive" });
      return;
    }
    createMutation.mutate(form);
  };

  const entries = entriesData?.entries || [];
  const totals = summary?.totals;
  const trappers = summary?.trappers;

  const progress = useMemo(() => {
    if (!trappers || !totals) return null;
    const approved = Number(totals.approvedHours || 0);
    const nextAt = Number(trappers.nextAt || 0);
    if (!nextAt) return { pct: 0, label: "" };
    const pct = Math.max(0, Math.min(100, Math.round((approved / nextAt) * 100)));
    return { pct, label: `${approved} / ${nextAt} hours` };
  }, [totals, trappers]);

  const canVerify = user && user.role >= 3;
  const isLoading = entriesLoading || summaryLoading;

  return (
    <ProtectedPage requiredFeature="SERVICE_LOG_SELF">
      <AppLayout>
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
                        <span>Pending Hours:</span>
                        <span className="font-semibold text-yellow-400" data-testid="text-pending-hours">{totals?.pendingHours || 0}</span>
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
                    approvedPoints={totals?.approvedHours || 0}
                    currentLevel={trappers?.level || "Starting Out"}
                    nextAt={trappers?.nextAt || 20}
                  />
                </CardContent>
              </Card>

              {/* Add Service Entry - Simplified */}
              <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90 mb-6">
                <CardHeader>
                  <CardTitle className="text-amber-100 flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Add Service Entry
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Hours Number Pad */}
                    <div>
                      <Label className="text-stone-300 mb-2 block">Hours</Label>
                      <div className="flex items-center gap-4">
                        <div className="bg-stone-800 border border-stone-700 rounded-lg px-4 py-3 text-2xl font-bold text-amber-400 min-w-[80px] text-center">
                          {form.hours || "0"}
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {["1", "2", "3", "C", "4", "5", "6", "←", "7", "8", "9", ".", "*", "0", "#", ""].map((num, i) => (
                            num ? (
                              <button
                                key={i}
                                type="button"
                                onClick={() => handleNumberPad(num)}
                                className={`w-10 h-10 rounded-lg font-bold text-lg transition-all
                                  ${num === "C" ? "bg-red-900/50 text-red-400 hover:bg-red-900/70" :
                                    num === "←" ? "bg-amber-900/50 text-amber-400 hover:bg-amber-900/70" :
                                    num === "*" || num === "#" ? "bg-stone-700 text-stone-400 hover:bg-stone-600" :
                                    "bg-stone-800 text-stone-200 hover:bg-stone-700 border border-stone-600"
                                  }`}
                                data-testid={`numpad-${num}`}
                              >
                                {num}
                              </button>
                            ) : <div key={i} />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Category Dropdown */}
                    <div>
                      <Label className="text-stone-300 mb-2 block">Category</Label>
                      <Select
                        value={form.category}
                        onValueChange={(value) => setForm({ ...form, category: value })}
                      >
                        <SelectTrigger 
                          className="w-full bg-stone-800 border-stone-700 text-stone-100"
                          data-testid="select-category"
                        >
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent className="bg-stone-800 border-stone-700">
                          {categoryOptions.map((cat) => (
                            <SelectItem 
                              key={cat} 
                              value={cat}
                              className="text-stone-100 focus:bg-stone-700 focus:text-amber-400"
                            >
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Description with word limit */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <Label className="text-stone-300">What did you do?</Label>
                        <span className={`text-xs ${getWordCount() >= 10 ? "text-red-400" : "text-stone-500"}`}>
                          {getWordCount()}/10 words
                        </span>
                      </div>
                      <Input
                        value={form.description}
                        onChange={(e) => handleDescriptionChange(e.target.value)}
                        placeholder="Brief description (10 words max)"
                        className="bg-stone-800 border-stone-700 text-stone-100"
                        data-testid="input-service-description"
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={createMutation.isPending}
                      className="w-full bg-amber-700 hover:bg-amber-600 text-white"
                      data-testid="button-save-service"
                    >
                      {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Save Entry
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Recent Entries - Simplified */}
              <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                <CardHeader>
                  <CardTitle className="text-amber-100">Recent Entries</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {entries.length === 0 ? (
                    <p className="text-stone-500 text-center py-4">No service entries yet. Add your first one above!</p>
                  ) : (
                    entries.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between p-3 bg-stone-800/50 rounded-lg border border-stone-700"
                        data-testid={`service-entry-${entry.id}`}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className="text-amber-400 font-bold text-lg w-12 text-center shrink-0">
                            {entry.hours}h
                          </span>
                          <span className="text-stone-300 truncate">{entry.description}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              entry.status === "approved"
                                ? "border-green-600 text-green-400"
                                : entry.status === "denied"
                                ? "border-red-600 text-red-400"
                                : "border-yellow-600 text-yellow-400"
                            }`}
                          >
                            {entry.status === "approved" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                            {entry.status === "denied" && <XCircle className="w-3 h-3 mr-1" />}
                            {entry.status === "pending" && <Clock className="w-3 h-3 mr-1" />}
                            {entry.status === "approved" ? "Approved" : entry.status === "denied" ? "Denied" : "Pending"}
                          </Badge>
                          {entry.status === "pending" && (
                            <div className="flex gap-1">
                              {canVerify && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 w-7 p-0 text-green-400 hover:bg-green-900/30"
                                    onClick={() => verifyMutation.mutate({ id: entry.id, decision: "approved" })}
                                    disabled={verifyMutation.isPending}
                                    data-testid={`button-approve-${entry.id}`}
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 w-7 p-0 text-red-400 hover:bg-red-900/30"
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
                                variant="ghost"
                                className="h-7 w-7 p-0 text-stone-400 hover:bg-stone-800"
                                onClick={() => deleteMutation.mutate(entry.id)}
                                disabled={deleteMutation.isPending}
                                data-testid={`button-delete-${entry.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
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
      </AppLayout>
    </ProtectedPage>
  );
}
