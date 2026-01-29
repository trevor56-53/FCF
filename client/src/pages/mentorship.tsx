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
import { Loader2, Heart, Users, Shield, Clock, CheckCircle, XCircle } from "lucide-react";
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

export default function MentorshipPage() {
  const [, navigate] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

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
      toast({ title: "Mentee Accepted", description: "You are now mentoring this member." });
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
      toast({ title: "Mentorship Ended" });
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
                  <p className="text-stone-300">You are currently being mentored. Your mentor will reach out to guide you on your FCF journey.</p>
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
                              <div className="flex items-center gap-3">
                                <span className="text-stone-200">Mentee #{mentee.id}</span>
                                <Badge className="bg-green-900/50 text-green-300">Active</Badge>
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-red-900/50 text-red-400"
                                onClick={() => endMentorshipMutation.mutate(mentee.id)}
                                data-testid={`button-end-${mentee.id}`}
                              >
                                End Mentorship
                              </Button>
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
        </Tabs>
      </div>
    </AppLayout>
  );
}

function MenteeRequestForm({ onSubmit, isPending }: { onSubmit: (data: any) => void; isPending: boolean }) {
  const [fcfLevel, setFcfLevel] = useState("");
  const [helpTopic, setHelpTopic] = useState("");
  const [note, setNote] = useState("");

  const FCF_LEVELS = ["PRE_FCF", "FRONTIERSMEN", "BUCKSKIN", "WILDERNESS"];
  const formatLevel = (level: string) => level.replace("_", "-").replace(/\b\w/g, l => l.toUpperCase());

  return (
    <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
      <CardHeader>
        <CardTitle className="text-amber-100">Request a Mentor</CardTitle>
        <CardDescription className="text-stone-400">
          Fill out this form to be matched with an experienced FCF member in your territory.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit({ menteeFcfLevel: fcfLevel, helpTopic, note: note || undefined });
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label className="text-stone-300">Your Current FCF Level</Label>
            <Select value={fcfLevel} onValueChange={setFcfLevel}>
              <SelectTrigger className="bg-stone-900 border-stone-700" data-testid="select-level">
                <SelectValue placeholder="Select your level" />
              </SelectTrigger>
              <SelectContent>
                {FCF_LEVELS.map(level => (
                  <SelectItem key={level} value={level}>{formatLevel(level)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-stone-300">What do you need help with?</Label>
            <Input
              value={helpTopic}
              onChange={(e) => setHelpTopic(e.target.value)}
              placeholder="e.g., Preparing for Frontiersman test"
              className="bg-stone-900 border-stone-700"
              data-testid="input-topic"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-stone-300">Additional Notes (optional)</Label>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any additional information..."
              className="bg-stone-900 border-stone-700"
              data-testid="input-note"
            />
          </div>

          <Button
            type="submit"
            disabled={!fcfLevel || !helpTopic || isPending}
            className="w-full bg-amber-700 hover:bg-amber-600"
            data-testid="button-submit-request"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Submit Request
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function MentorProfileForm({ onSubmit, isPending }: { onSubmit: (data: any) => void; isPending: boolean }) {
  const [fcfLevel, setFcfLevel] = useState("");
  const [bioShort, setBioShort] = useState("");
  const [skillsTags, setSkillsTags] = useState("");

  const FCF_LEVELS = ["FRONTIERSMEN", "BUCKSKIN", "WILDERNESS"];
  const formatLevel = (level: string) => level.replace("_", "-").replace(/\b\w/g, l => l.toUpperCase());

  return (
    <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
      <CardHeader>
        <CardTitle className="text-amber-100">Become a Mentor</CardTitle>
        <CardDescription className="text-stone-400">
          Create your mentor profile to help guide younger FCF members. Requires background check approval.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit({ fcfLevel, bioShort: bioShort || undefined, skillsTags: skillsTags || undefined });
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label className="text-stone-300">Your FCF Level</Label>
            <Select value={fcfLevel} onValueChange={setFcfLevel}>
              <SelectTrigger className="bg-stone-900 border-stone-700" data-testid="select-mentor-level">
                <SelectValue placeholder="Select your level" />
              </SelectTrigger>
              <SelectContent>
                {FCF_LEVELS.map(level => (
                  <SelectItem key={level} value={level}>{formatLevel(level)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-stone-300">Short Bio (optional)</Label>
            <Textarea
              value={bioShort}
              onChange={(e) => setBioShort(e.target.value)}
              placeholder="Tell potential mentees about yourself..."
              className="bg-stone-900 border-stone-700"
              data-testid="input-bio"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-stone-300">Skills / Expertise (optional)</Label>
            <Input
              value={skillsTags}
              onChange={(e) => setSkillsTags(e.target.value)}
              placeholder="e.g., flint & steel, leather work, archery"
              className="bg-stone-900 border-stone-700"
              data-testid="input-skills"
            />
          </div>

          <Button
            type="submit"
            disabled={!fcfLevel || isPending}
            className="w-full bg-amber-700 hover:bg-amber-600"
            data-testid="button-create-profile"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Create Mentor Profile
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
