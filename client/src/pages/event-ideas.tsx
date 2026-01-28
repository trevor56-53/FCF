import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Lightbulb, Send, CheckCircle2, Clock, Calendar, MapPin, Users } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { EventIdea } from "@shared/schema";

const EVENT_TYPES = [
  { value: "trace", label: "Trace (Small Gathering)" },
  { value: "rendezvous", label: "Rendezvous (Large Event)" },
  { value: "training", label: "Training / Workshop" },
  { value: "service", label: "Service Project" },
  { value: "campout", label: "Campout" },
  { value: "competition", label: "Competition" },
  { value: "other", label: "Other" }
];

const TARGET_AUDIENCES = [
  { value: "all", label: "All FCF Members" },
  { value: "frontiersmen", label: "Frontiersmen Only" },
  { value: "buckskin_plus", label: "Buckskin & Above" },
  { value: "wilderness", label: "Wilderness Only" },
  { value: "leaders", label: "Leaders Only" },
  { value: "families", label: "Families Welcome" }
];

export default function EventIdeas() {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    eventType: "",
    targetAudience: "",
    suggestedDate: "",
    location: ""
  });
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const { data: ideas = [], isLoading } = useQuery<EventIdea[]>({
    queryKey: ["/api/event-ideas"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/event-ideas");
      return res.json();
    }
  });

  const submitMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/event-ideas", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/event-ideas"] });
      setFormData({
        title: "",
        description: "",
        eventType: "",
        targetAudience: "",
        suggestedDate: "",
        location: ""
      });
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 5000);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.eventType || !formData.targetAudience) {
      return;
    }
    submitMutation.mutate(formData);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="border-yellow-600 text-yellow-400"><Clock className="w-3 h-3 mr-1" /> Pending Review</Badge>;
      case "approved":
        return <Badge className="bg-green-600"><CheckCircle2 className="w-3 h-3 mr-1" /> Approved</Badge>;
      case "declined":
        return <Badge variant="destructive">Declined</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <ProtectedPage title="Event Ideas" description="Share your ideas for FCF events">
      <AppLayout>
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lightbulb className="w-8 h-8 text-amber-500" />
            </div>
            <h1 className="font-cinzel text-4xl text-amber-100 mb-2">Ideas for Events</h1>
            <p className="text-stone-400 max-w-xl mx-auto">
              Have an idea for an FCF event? Share it with the leadership team! Your suggestions help shape our fellowship.
            </p>
          </div>

          {submitSuccess && (
            <div className="mb-8 p-4 bg-green-900/30 border border-green-700 rounded-lg text-green-300 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5" />
              <span>Thank you! Your event idea has been submitted for review.</span>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
              <CardHeader>
                <CardTitle className="text-amber-100">Submit an Idea</CardTitle>
                <CardDescription className="text-stone-400">
                  Describe your event idea and we'll review it
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-stone-300">Event Title *</Label>
                    <Input
                      id="title"
                      placeholder="e.g., Fall Rendezvous at Oak Creek"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="bg-stone-800 border-stone-700 text-white"
                      data-testid="input-event-title"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="eventType" className="text-stone-300">Event Type *</Label>
                    <Select value={formData.eventType} onValueChange={(v) => setFormData({ ...formData, eventType: v })}>
                      <SelectTrigger className="bg-stone-800 border-stone-700 text-white" data-testid="select-event-type">
                        <SelectValue placeholder="Select event type" />
                      </SelectTrigger>
                      <SelectContent>
                        {EVENT_TYPES.map(type => (
                          <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="targetAudience" className="text-stone-300">Who is this for? *</Label>
                    <Select value={formData.targetAudience} onValueChange={(v) => setFormData({ ...formData, targetAudience: v })}>
                      <SelectTrigger className="bg-stone-800 border-stone-700 text-white" data-testid="select-target-audience">
                        <SelectValue placeholder="Select target audience" />
                      </SelectTrigger>
                      <SelectContent>
                        {TARGET_AUDIENCES.map(aud => (
                          <SelectItem key={aud.value} value={aud.value}>{aud.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-stone-300">Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your event idea, what activities it might include, and why it would be valuable for the fellowship..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="bg-stone-800 border-stone-700 text-white min-h-[120px]"
                      data-testid="input-event-description"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="suggestedDate" className="text-stone-300">Suggested Date</Label>
                      <Input
                        id="suggestedDate"
                        type="date"
                        value={formData.suggestedDate}
                        onChange={(e) => setFormData({ ...formData, suggestedDate: e.target.value })}
                        className="bg-stone-800 border-stone-700 text-white"
                        data-testid="input-suggested-date"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location" className="text-stone-300">Location</Label>
                      <Input
                        id="location"
                        placeholder="e.g., Camp XYZ"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="bg-stone-800 border-stone-700 text-white"
                        data-testid="input-location"
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-amber-700 hover:bg-amber-600 text-white"
                    disabled={submitMutation.isPending || !formData.title || !formData.description || !formData.eventType || !formData.targetAudience}
                    data-testid="button-submit-idea"
                  >
                    {submitMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4 mr-2" />
                    )}
                    Submit Idea
                  </Button>
                </form>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <h2 className="font-cinzel text-xl text-amber-100">Your Submitted Ideas</h2>
              
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
                </div>
              ) : ideas.length === 0 ? (
                <div className="text-center py-12 text-stone-500">
                  <Lightbulb className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>You haven't submitted any ideas yet.</p>
                  <p className="text-sm mt-1">Share your first idea using the form!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {ideas.map((idea) => (
                    <Card key={idea.id} className="border-stone-700 bg-stone-900/50">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-white">{idea.title}</h3>
                          {getStatusBadge(idea.status)}
                        </div>
                        <p className="text-sm text-stone-400 mb-3">{idea.description}</p>
                        <div className="flex flex-wrap gap-2 text-xs text-stone-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(idea.createdAt).toLocaleDateString()}
                          </span>
                          {idea.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {idea.location}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {TARGET_AUDIENCES.find(a => a.value === idea.targetAudience)?.label || idea.targetAudience}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-12 p-6 bg-stone-900/50 rounded-lg border border-stone-700">
            <h3 className="font-cinzel text-lg text-amber-100 mb-2">Questions or Want to Help Plan?</h3>
            <p className="text-stone-400 text-sm">
              Contact Trevor McCrate at <a href="tel:918-527-4236" className="text-amber-400 hover:underline">918-527-4236</a> or 
              email <a href="mailto:Trevormccrate@gmail.com" className="text-amber-400 hover:underline">Trevormccrate@gmail.com</a>
            </p>
          </div>
        </div>
      </AppLayout>
    </ProtectedPage>
  );
}
