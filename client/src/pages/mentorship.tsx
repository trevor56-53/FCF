import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Heart, Users, MessageCircle, Shield, Clock, CheckCircle, XCircle, Send, Flag, ArrowLeft } from "lucide-react";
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
  targetStepId: string | null;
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

type Message = {
  id: number;
  threadId: number;
  senderUserId: string;
  body: string;
  createdAt: string;
};

export default function MentorshipPage() {
  const [, navigate] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedThread, setSelectedThread] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [reportReason, setReportReason] = useState("");
  const [showReportForm, setShowReportForm] = useState(false);

  const { data: mentorProfile, isLoading: profileLoading } = useQuery<MentorProfile | null>({
    queryKey: ["/api/mentorship/mentor-profile"],
    enabled: !!user
  });

  const { data: myRequest } = useQuery<MenteeRequest | null>({
    queryKey: ["/api/mentorship/my-request"],
    enabled: !!user
  });

  const { data: myAssignment } = useQuery<MentorAssignment | null>({
    queryKey: ["/api/mentorship/my-assignment"],
    enabled: !!user
  });

  const { data: openRequests } = useQuery<MenteeRequest[]>({
    queryKey: ["/api/mentorship/requests"],
    enabled: !!user && !!mentorProfile && mentorProfile.backgroundCheckStatus === "APPROVED" && mentorProfile.isActiveMentor
  });

  const { data: myMentees } = useQuery<MentorAssignment[]>({
    queryKey: ["/api/mentorship/my-mentees"],
    enabled: !!user && !!mentorProfile
  });

  const { data: threads } = useQuery<MessageThread[]>({
    queryKey: ["/api/messages/threads"],
    enabled: !!user
  });

  const { data: threadData } = useQuery<{ thread: MessageThread; messages: Message[] }>({
    queryKey: ["/api/messages/threads", selectedThread],
    enabled: !!selectedThread,
    refetchInterval: 10000
  });

  const createMentorProfileMutation = useMutation({
    mutationFn: async (data: { fcfLevel: string; bioShort?: string; skillsTags?: string }) => {
      return apiRequest("POST", "/api/mentorship/mentor-profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mentorship/mentor-profile"] });
      toast({ title: "Success", description: "Mentor profile created! Pending background check approval." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to create profile", variant: "destructive" });
    }
  });

  const updateMentorProfileMutation = useMutation({
    mutationFn: async (data: Partial<{ bioShort: string; skillsTags: string; isActiveMentor: boolean }>) => {
      return apiRequest("PATCH", "/api/mentorship/mentor-profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mentorship/mentor-profile"] });
      toast({ title: "Profile Updated" });
    }
  });

  const submitMenteeRequestMutation = useMutation({
    mutationFn: async (data: { menteeFcfLevel: string; helpTopic: string; note?: string }) => {
      return apiRequest("POST", "/api/mentorship/request", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mentorship/my-request"] });
      toast({ title: "Request Submitted", description: "A mentor in your territory will review your request." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to submit request", variant: "destructive" });
    }
  });

  const pickupMenteeMutation = useMutation({
    mutationFn: async (requestId: number) => {
      return apiRequest("POST", `/api/mentorship/pickup/${requestId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mentorship/requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mentorship/my-mentees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/threads"] });
      toast({ title: "Mentee Accepted", description: "You can now message your new mentee." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to pick up mentee", variant: "destructive" });
    }
  });

  const endMentorshipMutation = useMutation({
    mutationFn: async (assignmentId: number) => {
      return apiRequest("POST", `/api/mentorship/end/${assignmentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mentorship/my-assignment"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mentorship/my-mentees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/threads"] });
      toast({ title: "Mentorship Ended" });
    }
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { threadId: number; body: string }) => {
      return apiRequest("POST", "/api/messages/send", data);
    },
    onSuccess: () => {
      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: ["/api/messages/threads", selectedThread] });
    },
    onError: (error: any) => {
      toast({ title: "Message Blocked", description: error.message || "Failed to send message", variant: "destructive" });
    }
  });

  const reportThreadMutation = useMutation({
    mutationFn: async ({ threadId, reason }: { threadId: number; reason: string }) => {
      return apiRequest("POST", `/api/messages/report/${threadId}`, { reason });
    },
    onSuccess: () => {
      setShowReportForm(false);
      setReportReason("");
      toast({ title: "Report Submitted", description: "Staff will review this conversation." });
    }
  });

  if (authLoading || profileLoading) {
    return (
      <AppLayout>
        <div className="min-h-[80vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    navigate("/login");
    return null;
  }

  const canBeMentor = user.role >= 2.5;
  const isApprovedMentor = mentorProfile?.backgroundCheckStatus === "APPROVED";
  const isMentorActive = mentorProfile?.isActiveMentor;

  const FCF_LEVELS = ["PRE_FCF", "FRONTIERSMEN", "BUCKSKIN", "WILDERNESS"];
  const formatLevel = (level: string) => level.replace("_", "-").replace(/\b\w/g, l => l.toUpperCase());

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="font-cinzel text-3xl text-amber-100 mb-2 flex items-center gap-3">
            <Heart className="w-8 h-8 text-amber-500" />
            Mentorship Program
          </h1>
          <p className="text-stone-400">
            Connect with experienced FCF members for guidance on your advancement journey.
          </p>
        </div>

        <Tabs defaultValue={canBeMentor ? "mentor" : "mentee"} className="space-y-6">
          <TabsList className="bg-stone-900 border border-stone-700">
            <TabsTrigger value="mentee" className="data-[state=active]:bg-amber-900/50" data-testid="tab-mentee">
              Find a Mentor
            </TabsTrigger>
            {canBeMentor && (
              <TabsTrigger value="mentor" className="data-[state=active]:bg-amber-900/50" data-testid="tab-mentor">
                Mentor Dashboard
              </TabsTrigger>
            )}
            {threads && threads.length > 0 && (
              <TabsTrigger value="messages" className="data-[state=active]:bg-amber-900/50" data-testid="tab-messages">
                Messages
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="mentee" className="space-y-6">
            {myAssignment && myAssignment.status === "ACTIVE" ? (
              <Card className="border-green-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                <CardHeader>
                  <CardTitle className="text-green-400 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    You Have a Mentor
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-stone-300">You are currently being mentored. Check your Messages tab to communicate.</p>
                  <Button
                    variant="outline"
                    className="border-red-900/50 text-red-400 hover:bg-red-900/20"
                    onClick={() => endMentorshipMutation.mutate(myAssignment.id)}
                    data-testid="button-end-mentorship"
                  >
                    End Mentorship
                  </Button>
                </CardContent>
              </Card>
            ) : myRequest && myRequest.status === "OPEN" ? (
              <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                <CardHeader>
                  <CardTitle className="text-amber-100 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-amber-500" />
                    Request Pending
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-stone-300">Your mentor request is pending. A mentor in your territory will pick it up soon.</p>
                  <div className="text-sm text-stone-400">
                    <p>Topic: {myRequest.helpTopic}</p>
                    <p>FCF Level: {formatLevel(myRequest.menteeFcfLevel)}</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <MenteeRequestForm onSubmit={submitMenteeRequestMutation.mutate} isPending={submitMenteeRequestMutation.isPending} />
            )}
          </TabsContent>

          {canBeMentor && (
            <TabsContent value="mentor" className="space-y-6">
              {!mentorProfile ? (
                <MentorProfileForm onSubmit={createMentorProfileMutation.mutate} isPending={createMentorProfileMutation.isPending} />
              ) : (
                <div className="space-y-6">
                  <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                    <CardHeader>
                      <CardTitle className="text-amber-100 flex items-center gap-2">
                        <Shield className="w-5 h-5 text-amber-500" />
                        Mentor Status
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant={isApprovedMentor ? "default" : "secondary"} className={isApprovedMentor ? "bg-green-900/50 text-green-300" : "bg-amber-900/50 text-amber-300"}>
                          {mentorProfile.backgroundCheckStatus === "PENDING" && "Background Check Pending"}
                          {mentorProfile.backgroundCheckStatus === "APPROVED" && "Verified Mentor"}
                          {mentorProfile.backgroundCheckStatus === "REJECTED" && "Background Check Denied"}
                        </Badge>
                        <Badge variant="outline" className="border-stone-600 text-stone-300">
                          {formatLevel(mentorProfile.fcfLevel)}
                        </Badge>
                        {isMentorActive && (
                          <Badge className="bg-blue-900/50 text-blue-300">Active</Badge>
                        )}
                      </div>
                      
                      {isApprovedMentor && (
                        <div className="flex items-center gap-4">
                          <span className="text-stone-300">Accepting new mentees:</span>
                          <Button
                            variant={isMentorActive ? "default" : "outline"}
                            size="sm"
                            onClick={() => updateMentorProfileMutation.mutate({ isActiveMentor: !isMentorActive })}
                            data-testid="button-toggle-active"
                          >
                            {isMentorActive ? "Yes" : "No"}
                          </Button>
                        </div>
                      )}
                      
                      {mentorProfile.bioShort && (
                        <p className="text-stone-400 text-sm">{mentorProfile.bioShort}</p>
                      )}
                    </CardContent>
                  </Card>

                  {isApprovedMentor && isMentorActive && openRequests && openRequests.length > 0 && (
                    <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                      <CardHeader>
                        <CardTitle className="text-amber-100 flex items-center gap-2">
                          <Users className="w-5 h-5 text-amber-500" />
                          Open Mentee Requests ({openRequests.length})
                        </CardTitle>
                        <CardDescription className="text-stone-400">
                          Members in your territory looking for mentorship
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {openRequests.map(request => (
                            <div key={request.id} className="p-4 bg-stone-800/50 rounded-lg border border-stone-700">
                              <div className="flex items-start justify-between gap-4">
                                <div className="space-y-1">
                                  <Badge variant="outline" className="border-amber-700 text-amber-300">
                                    {formatLevel(request.menteeFcfLevel)}
                                  </Badge>
                                  <p className="text-stone-200 font-medium">{request.helpTopic}</p>
                                  {request.note && (
                                    <p className="text-stone-400 text-sm">{request.note}</p>
                                  )}
                                </div>
                                <Button
                                  size="sm"
                                  onClick={() => pickupMenteeMutation.mutate(request.id)}
                                  disabled={pickupMenteeMutation.isPending}
                                  className="bg-amber-700 hover:bg-amber-600"
                                  data-testid={`button-pickup-${request.id}`}
                                >
                                  {pickupMenteeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Accept"}
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {myMentees && myMentees.filter(m => m.status === "ACTIVE").length > 0 && (
                    <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                      <CardHeader>
                        <CardTitle className="text-amber-100 flex items-center gap-2">
                          <Heart className="w-5 h-5 text-red-500" />
                          My Mentees ({myMentees.filter(m => m.status === "ACTIVE").length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {myMentees.filter(m => m.status === "ACTIVE").map(mentee => (
                            <div key={mentee.id} className="flex items-center justify-between p-3 bg-stone-800/50 rounded-lg">
                              <span className="text-stone-200">Mentee #{mentee.id}</span>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    const thread = threads?.find(t => t.assignmentId === mentee.id);
                                    if (thread) setSelectedThread(thread.id);
                                  }}
                                  data-testid={`button-message-${mentee.id}`}
                                >
                                  <MessageCircle className="w-4 h-4 mr-1" />
                                  Message
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-red-900/50 text-red-400"
                                  onClick={() => endMentorshipMutation.mutate(mentee.id)}
                                  data-testid={`button-end-${mentee.id}`}
                                >
                                  End
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </TabsContent>
          )}

          <TabsContent value="messages" className="space-y-6">
            {selectedThread && threadData ? (
              <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" onClick={() => setSelectedThread(null)}>
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <CardTitle className="text-amber-100">Conversation</CardTitle>
                    {threadData.thread.isLocked && (
                      <Badge variant="destructive">Locked</Badge>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-400"
                    onClick={() => setShowReportForm(!showReportForm)}
                    data-testid="button-report"
                  >
                    <Flag className="w-4 h-4 mr-1" />
                    Report
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {showReportForm && (
                    <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-lg space-y-3">
                      <Label className="text-red-300">Report Reason</Label>
                      <Textarea
                        value={reportReason}
                        onChange={(e) => setReportReason(e.target.value)}
                        placeholder="Please describe why you're reporting this conversation..."
                        className="bg-stone-900 border-stone-700"
                      />
                      <Button
                        onClick={() => reportThreadMutation.mutate({ threadId: selectedThread, reason: reportReason })}
                        disabled={!reportReason.trim()}
                        className="bg-red-700 hover:bg-red-600"
                      >
                        Submit Report
                      </Button>
                    </div>
                  )}
                  
                  <div className="h-[400px] overflow-y-auto space-y-3 p-4 bg-stone-950 rounded-lg border border-stone-800">
                    {threadData.messages.length === 0 ? (
                      <p className="text-center text-stone-500">No messages yet. Start the conversation!</p>
                    ) : (
                      threadData.messages.map(msg => (
                        <div
                          key={msg.id}
                          className={`p-3 rounded-lg max-w-[80%] ${
                            msg.senderUserId === user.id
                              ? "ml-auto bg-amber-900/30 text-amber-100"
                              : "mr-auto bg-stone-800 text-stone-200"
                          }`}
                        >
                          <p className="text-sm">{msg.body}</p>
                          <p className="text-xs text-stone-500 mt-1">
                            {new Date(msg.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  {!threadData.thread.isLocked && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (newMessage.trim()) {
                          sendMessageMutation.mutate({ threadId: selectedThread, body: newMessage });
                        }
                      }}
                      className="flex gap-2"
                    >
                      <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message... (no links allowed)"
                        className="bg-stone-900 border-stone-700 flex-1"
                        data-testid="input-message"
                      />
                      <Button
                        type="submit"
                        disabled={!newMessage.trim() || sendMessageMutation.isPending}
                        className="bg-amber-700 hover:bg-amber-600"
                        data-testid="button-send"
                      >
                        {sendMessageMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                <CardHeader>
                  <CardTitle className="text-amber-100 flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-amber-500" />
                    Conversations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {threads && threads.length > 0 ? (
                    <div className="space-y-3">
                      {threads.map(thread => (
                        <div
                          key={thread.id}
                          onClick={() => setSelectedThread(thread.id)}
                          className="p-4 bg-stone-800/50 rounded-lg border border-stone-700 cursor-pointer hover:bg-stone-800 transition-colors"
                          data-testid={`thread-${thread.id}`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <MessageCircle className="w-4 h-4 text-amber-500" />
                              <span className="text-stone-200">
                                Mentorship #{thread.assignmentId}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {thread.isLocked && <Badge variant="destructive">Locked</Badge>}
                              <span className="text-xs text-stone-500">
                                {new Date(thread.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-stone-500">No conversations yet.</p>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

function MenteeRequestForm({ onSubmit, isPending }: { onSubmit: (data: any) => void; isPending: boolean }) {
  const [fcfLevel, setFcfLevel] = useState("");
  const [helpTopic, setHelpTopic] = useState("");
  const [note, setNote] = useState("");

  return (
    <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
      <CardHeader>
        <CardTitle className="text-amber-100">Request a Mentor</CardTitle>
        <CardDescription className="text-stone-400">
          Submit a request to be matched with an experienced FCF member in your territory.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fcfLevel" className="text-stone-200">Your Current FCF Level</Label>
          <Select value={fcfLevel} onValueChange={setFcfLevel}>
            <SelectTrigger className="bg-stone-900 border-stone-700" data-testid="select-fcf-level">
              <SelectValue placeholder="Select your level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PRE_FCF">Pre-FCF (Not yet inducted)</SelectItem>
              <SelectItem value="FRONTIERSMEN">Frontiersman</SelectItem>
              <SelectItem value="BUCKSKIN">Buckskin</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="helpTopic" className="text-stone-200">What do you need help with?</Label>
          <Input
            id="helpTopic"
            value={helpTopic}
            onChange={(e) => setHelpTopic(e.target.value)}
            placeholder="e.g., Fire building, Knife skills, Trail advancement"
            className="bg-stone-900 border-stone-700"
            data-testid="input-help-topic"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="note" className="text-stone-200">Additional Notes (optional)</Label>
          <Textarea
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Any additional details about your mentorship request..."
            className="bg-stone-900 border-stone-700"
            data-testid="input-note"
          />
        </div>

        <Button
          onClick={() => onSubmit({ menteeFcfLevel: fcfLevel, helpTopic, note: note || undefined })}
          disabled={!fcfLevel || !helpTopic || isPending}
          className="bg-amber-700 hover:bg-amber-600 w-full"
          data-testid="button-submit-request"
        >
          {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          Submit Request
        </Button>
      </CardContent>
    </Card>
  );
}

function MentorProfileForm({ onSubmit, isPending }: { onSubmit: (data: any) => void; isPending: boolean }) {
  const [fcfLevel, setFcfLevel] = useState("");
  const [bioShort, setBioShort] = useState("");
  const [skillsTags, setSkillsTags] = useState("");

  return (
    <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
      <CardHeader>
        <CardTitle className="text-amber-100">Become a Mentor</CardTitle>
        <CardDescription className="text-stone-400">
          Share your experience and help newer members on their FCF journey. A background check is required.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fcfLevel" className="text-stone-200">Your FCF Level</Label>
          <Select value={fcfLevel} onValueChange={setFcfLevel}>
            <SelectTrigger className="bg-stone-900 border-stone-700" data-testid="select-mentor-level">
              <SelectValue placeholder="Select your level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="FRONTIERSMEN">Frontiersman</SelectItem>
              <SelectItem value="BUCKSKIN">Buckskin</SelectItem>
              <SelectItem value="WILDERNESS">Wilderness</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-stone-500">
            Wilderness members can mentor any level. Buckskin can mentor Frontiersman & Pre-FCF.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="bioShort" className="text-stone-200">Short Bio (optional)</Label>
          <Textarea
            id="bioShort"
            value={bioShort}
            onChange={(e) => setBioShort(e.target.value)}
            placeholder="Tell potential mentees about your FCF experience..."
            maxLength={250}
            className="bg-stone-900 border-stone-700"
            data-testid="input-bio"
          />
          <p className="text-xs text-stone-500">{bioShort.length}/250 characters</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="skillsTags" className="text-stone-200">Skills & Specialties (optional)</Label>
          <Input
            id="skillsTags"
            value={skillsTags}
            onChange={(e) => setSkillsTags(e.target.value)}
            placeholder="e.g., Fire building, Knife skills, Leatherwork"
            className="bg-stone-900 border-stone-700"
            data-testid="input-skills"
          />
        </div>

        <Button
          onClick={() => onSubmit({ fcfLevel, bioShort: bioShort || undefined, skillsTags: skillsTags || undefined })}
          disabled={!fcfLevel || isPending}
          className="bg-amber-700 hover:bg-amber-600 w-full"
          data-testid="button-create-profile"
        >
          {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          Create Mentor Profile
        </Button>
      </CardContent>
    </Card>
  );
}
