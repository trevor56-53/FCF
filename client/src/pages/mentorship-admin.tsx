import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Shield, Users, MessageCircle, AlertTriangle, CheckCircle, XCircle, Lock, Unlock, Eye } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

type MentorProfile = {
  id: number;
  userId: string;
  territoryId: number;
  fcfLevel: string;
  bioShort: string | null;
  skillsTags: string | null;
  emailVerified: boolean;
  backgroundCheckStatus: string;
  backgroundCheckApprovedBy: string | null;
  backgroundCheckApprovedAt: string | null;
  isActiveMentor: boolean;
  createdAt: string;
};

type MenteeRequest = {
  id: number;
  menteeUserId: string;
  territoryId: number;
  menteeFcfLevel: string;
  helpTopic: string;
  note: string | null;
  status: string;
  createdAt: string;
};

type MentorAssignment = {
  id: number;
  menteeRequestId: number;
  mentorUserId: string;
  menteeUserId: string;
  territoryId: number;
  startedAt: string;
  endedAt: string | null;
  status: string;
};

type MessageThread = {
  id: number;
  assignmentId: number;
  mentorUserId: string;
  menteeUserId: string;
  territoryId: number;
  isLocked: boolean;
  createdAt: string;
};

type ModerationEvent = {
  id: number;
  threadId: number;
  actorUserId: string;
  eventType: string;
  details: any;
  createdAt: string;
};

export default function MentorshipAdminPage() {
  const [, navigate] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: pendingMentors, isLoading: mentorsLoading } = useQuery<MentorProfile[]>({
    queryKey: ["/api/admin/mentorship/pending-mentors"],
    enabled: !!user && user.role >= 5
  });

  const { data: allRequests } = useQuery<MenteeRequest[]>({
    queryKey: ["/api/admin/mentorship/requests"],
    enabled: !!user && user.role >= 5
  });

  const { data: allAssignments } = useQuery<MentorAssignment[]>({
    queryKey: ["/api/admin/mentorship/assignments"],
    enabled: !!user && user.role >= 5
  });

  const { data: allThreads } = useQuery<MessageThread[]>({
    queryKey: ["/api/admin/mentorship/threads"],
    enabled: !!user && user.role >= 5
  });

  const { data: moderationEvents } = useQuery<ModerationEvent[]>({
    queryKey: ["/api/admin/mentorship/moderation"],
    enabled: !!user && user.role >= 5
  });

  const approveMentorMutation = useMutation({
    mutationFn: async (userId: string) => {
      return apiRequest("POST", `/api/admin/mentorship/approve/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mentorship/pending-mentors"] });
      toast({ title: "Mentor Approved", description: "Background check approved. They can now mentor." });
    }
  });

  const denyMentorMutation = useMutation({
    mutationFn: async (userId: string) => {
      return apiRequest("POST", `/api/admin/mentorship/deny/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mentorship/pending-mentors"] });
      toast({ title: "Mentor Denied", description: "Background check denied." });
    }
  });

  const toggleThreadLockMutation = useMutation({
    mutationFn: async ({ threadId, locked }: { threadId: number; locked: boolean }) => {
      return apiRequest("POST", `/api/admin/mentorship/threads/${threadId}/lock`, { locked });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mentorship/threads"] });
      toast({ title: "Thread Updated" });
    }
  });

  const endAssignmentMutation = useMutation({
    mutationFn: async (assignmentId: number) => {
      return apiRequest("POST", `/api/admin/mentorship/assignments/${assignmentId}/end`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mentorship/assignments"] });
      toast({ title: "Assignment Ended" });
    }
  });

  if (authLoading || mentorsLoading) {
    return (
      <AppLayout>
        <div className="min-h-[80vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        </div>
      </AppLayout>
    );
  }

  if (!user || user.role < 5) {
    navigate("/dashboard");
    return null;
  }

  const formatLevel = (level: string) => level.replace("_", "-").replace(/\b\w/g, l => l.toUpperCase());

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="font-cinzel text-3xl text-amber-100 mb-2 flex items-center gap-3">
            <Shield className="w-8 h-8 text-amber-500" />
            Mentorship Administration
          </h1>
          <p className="text-stone-400">
            Manage mentor approvals, monitor conversations, and handle moderation.
          </p>
        </div>

        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList className="bg-stone-900 border border-stone-700">
            <TabsTrigger value="pending" className="data-[state=active]:bg-amber-900/50" data-testid="tab-pending">
              Pending Approvals {pendingMentors && pendingMentors.length > 0 && `(${pendingMentors.length})`}
            </TabsTrigger>
            <TabsTrigger value="assignments" className="data-[state=active]:bg-amber-900/50" data-testid="tab-assignments">
              Assignments
            </TabsTrigger>
            <TabsTrigger value="threads" className="data-[state=active]:bg-amber-900/50" data-testid="tab-threads">
              Threads
            </TabsTrigger>
            <TabsTrigger value="moderation" className="data-[state=active]:bg-amber-900/50" data-testid="tab-moderation">
              Moderation Log
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-6">
            <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
              <CardHeader>
                <CardTitle className="text-amber-100 flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-500" />
                  Pending Background Checks
                </CardTitle>
                <CardDescription className="text-stone-400">
                  Review and approve mentor applications
                </CardDescription>
              </CardHeader>
              <CardContent>
                {pendingMentors && pendingMentors.length > 0 ? (
                  <div className="space-y-4">
                    {pendingMentors.map(mentor => (
                      <div key={mentor.id} className="p-4 bg-stone-800/50 rounded-lg border border-stone-700">
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-stone-200 font-medium">User ID: {mentor.userId}</span>
                              <Badge variant="outline" className="border-amber-700 text-amber-300">
                                {formatLevel(mentor.fcfLevel)}
                              </Badge>
                            </div>
                            <p className="text-stone-400 text-sm">Territory: {mentor.territoryId}</p>
                            {mentor.bioShort && (
                              <p className="text-stone-300 text-sm">{mentor.bioShort}</p>
                            )}
                            {mentor.skillsTags && (
                              <p className="text-stone-500 text-xs">Skills: {mentor.skillsTags}</p>
                            )}
                            <p className="text-stone-500 text-xs">
                              Applied: {new Date(mentor.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="bg-green-700 hover:bg-green-600"
                              onClick={() => approveMentorMutation.mutate(mentor.userId)}
                              disabled={approveMentorMutation.isPending}
                              data-testid={`button-approve-${mentor.userId}`}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-red-900/50 text-red-400 hover:bg-red-900/20"
                              onClick={() => denyMentorMutation.mutate(mentor.userId)}
                              disabled={denyMentorMutation.isPending}
                              data-testid={`button-deny-${mentor.userId}`}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Deny
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-stone-500 py-8">No pending mentor applications.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="assignments" className="space-y-6">
            <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
              <CardHeader>
                <CardTitle className="text-amber-100">Active Assignments</CardTitle>
                <CardDescription className="text-stone-400">
                  All current mentorship relationships
                </CardDescription>
              </CardHeader>
              <CardContent>
                {allAssignments && allAssignments.filter(a => a.status === "ACTIVE").length > 0 ? (
                  <div className="space-y-3">
                    {allAssignments.filter(a => a.status === "ACTIVE").map(assignment => (
                      <div key={assignment.id} className="p-4 bg-stone-800/50 rounded-lg border border-stone-700 flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-stone-200">
                            <span className="text-stone-500">Mentor:</span> {assignment.mentorUserId}
                          </p>
                          <p className="text-stone-200">
                            <span className="text-stone-500">Mentee:</span> {assignment.menteeUserId}
                          </p>
                          <p className="text-stone-500 text-xs">
                            Started: {new Date(assignment.startedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-900/50 text-red-400"
                          onClick={() => endAssignmentMutation.mutate(assignment.id)}
                          data-testid={`button-end-assignment-${assignment.id}`}
                        >
                          End Assignment
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-stone-500 py-8">No active assignments.</p>
                )}
              </CardContent>
            </Card>

            <Card className="border-stone-800 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
              <CardHeader>
                <CardTitle className="text-stone-400">Open Requests ({allRequests?.filter(r => r.status === "OPEN").length || 0})</CardTitle>
              </CardHeader>
              <CardContent>
                {allRequests && allRequests.filter(r => r.status === "OPEN").length > 0 ? (
                  <div className="space-y-2">
                    {allRequests.filter(r => r.status === "OPEN").map(request => (
                      <div key={request.id} className="p-3 bg-stone-800/30 rounded-lg text-sm">
                        <p className="text-stone-300">
                          <span className="text-stone-500">User:</span> {request.menteeUserId} | 
                          <span className="text-stone-500"> Level:</span> {formatLevel(request.menteeFcfLevel)} |
                          <span className="text-stone-500"> Topic:</span> {request.helpTopic}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-stone-500 text-sm">No open requests.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="threads" className="space-y-6">
            <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
              <CardHeader>
                <CardTitle className="text-amber-100 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-amber-500" />
                  Message Threads
                </CardTitle>
                <CardDescription className="text-stone-400">
                  Monitor and moderate mentorship conversations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {allThreads && allThreads.length > 0 ? (
                  <div className="space-y-3">
                    {allThreads.map(thread => (
                      <div key={thread.id} className="p-4 bg-stone-800/50 rounded-lg border border-stone-700 flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-stone-200">Thread #{thread.id}</span>
                            {thread.isLocked && (
                              <Badge variant="destructive">Locked</Badge>
                            )}
                          </div>
                          <p className="text-stone-400 text-sm">
                            <span className="text-stone-500">Mentor:</span> {thread.mentorUserId} | 
                            <span className="text-stone-500"> Mentee:</span> {thread.menteeUserId}
                          </p>
                          <p className="text-stone-500 text-xs">
                            Created: {new Date(thread.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/mentorship?thread=${thread.id}`)}
                            data-testid={`button-view-thread-${thread.id}`}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className={thread.isLocked ? "border-green-700 text-green-400" : "border-red-700 text-red-400"}
                            onClick={() => toggleThreadLockMutation.mutate({ threadId: thread.id, locked: !thread.isLocked })}
                            data-testid={`button-lock-${thread.id}`}
                          >
                            {thread.isLocked ? (
                              <>
                                <Unlock className="w-4 h-4 mr-1" />
                                Unlock
                              </>
                            ) : (
                              <>
                                <Lock className="w-4 h-4 mr-1" />
                                Lock
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-stone-500 py-8">No message threads yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="moderation" className="space-y-6">
            <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
              <CardHeader>
                <CardTitle className="text-amber-100 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  Moderation Events
                </CardTitle>
                <CardDescription className="text-stone-400">
                  Blocked messages, reports, and admin actions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {moderationEvents && moderationEvents.length > 0 ? (
                  <div className="space-y-3">
                    {moderationEvents.map(event => (
                      <div key={event.id} className="p-4 bg-stone-800/50 rounded-lg border border-stone-700">
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge 
                                variant={event.eventType.includes("BLOCKED") || event.eventType === "REPORT_SUBMITTED" ? "destructive" : "secondary"}
                                className={
                                  event.eventType.includes("BLOCKED") ? "bg-red-900/50 text-red-300" :
                                  event.eventType === "REPORT_SUBMITTED" ? "bg-orange-900/50 text-orange-300" :
                                  "bg-blue-900/50 text-blue-300"
                                }
                              >
                                {event.eventType.replace(/_/g, " ")}
                              </Badge>
                              <span className="text-stone-500 text-xs">
                                {new Date(event.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-stone-400 text-sm">
                              <span className="text-stone-500">Thread:</span> {event.threadId} | 
                              <span className="text-stone-500"> Actor:</span> {event.actorUserId}
                            </p>
                            {event.details && Object.keys(event.details).length > 0 && (
                              <pre className="text-stone-500 text-xs bg-stone-900 p-2 rounded mt-2 overflow-x-auto">
                                {JSON.stringify(event.details, null, 2)}
                              </pre>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-stone-500 py-8">No moderation events recorded.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
