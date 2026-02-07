import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Save, RefreshCw, ChevronDown, ChevronRight, Plus, Trash2, Loader2, ShieldAlert, LogIn, Upload, FileText, Check, AlertCircle, Sparkles, MessageSquare, CheckCircle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

import { DEFAULT_LEADERSHIP_SLOTS, Slot } from "@/data/chapterLeadershipDefaults";
import { TERRITORY_META, TerritoryMeta } from "@/data/fcfMapData";
import { DEFAULT_EVENTS, Event, DEFAULT_CONTACT, ContactInfo } from "@/data/siteSettings";
import { LeadershipSlotCard } from "@/components/LeadershipSlotCard";
import { useAuth } from "@/hooks/use-auth";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

const ROLE_LEVELS = {
  MEMBER: 2,
  OUTPOST_COORDINATOR: 2.5,
  DISTRICT: 3,
  TERRITORY: 4,
  SUPER_ADMIN: 5
};

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [leadership, setLeadership] = useState<Slot[]>(DEFAULT_LEADERSHIP_SLOTS);
  const [territories, setTerritories] = useState<Record<string, TerritoryMeta>>(TERRITORY_META);
  const [events, setEvents] = useState<Event[]>(DEFAULT_EVENTS);
  const [contact, setContact] = useState<ContactInfo>(DEFAULT_CONTACT);
  
  const [selectedIdea, setSelectedIdea] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState("");

  const { data: leadershipData, isLoading: leadershipLoading } = useQuery({
    queryKey: ["/api/leadership"],
    queryFn: async () => {
      const res = await fetch("/api/leadership");
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: territoriesData, isLoading: territoriesLoading } = useQuery({
    queryKey: ["/api/territories"],
    queryFn: async () => {
      const res = await fetch("/api/territories");
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: eventsData, isLoading: eventsLoading } = useQuery({
    queryKey: ["/api/events"],
    queryFn: async () => {
      const res = await fetch("/api/events");
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: settingsData, isLoading: settingsLoading } = useQuery({
    queryKey: ["/api/settings"],
    queryFn: async () => {
      const res = await fetch("/api/settings");
      if (!res.ok) return null;
      return res.json();
    }
  });

  const { data: ideasData, isLoading: ideasLoading } = useQuery({
    queryKey: ["/api/event-ideas"],
    queryFn: async () => {
      const res = await fetch("/api/event-ideas");
      if (!res.ok) return [];
      return res.json();
    }
  });

  const ideaStatusMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: number, status: string, notes: string }) => {
      const res = await apiRequest("PATCH", `/api/event-ideas/${id}`, { status, adminNotes: notes });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/event-ideas"] });
      toast.success("Idea status updated");
      setSelectedIdea(null);
    },
    onError: (err: Error) => {
      toast.error("Failed to update: " + err.message);
    }
  });

  useEffect(() => {
    if (leadershipData && leadershipData.length > 0) {
      const slots: Slot[] = leadershipData.map((s: any) => ({
        id: s.slotId,
        title: s.title,
        personName: s.personName,
        nickname: s.nickname,
        notes: s.notes
      }));
      setLeadership(slots);
    }
  }, [leadershipData]);

  useEffect(() => {
    if (territoriesData && territoriesData.length > 0) {
      const terrsMap: Record<string, TerritoryMeta> = {};
      for (const t of territoriesData) {
        terrsMap[t.id] = t as TerritoryMeta;
      }
      setTerritories({ ...TERRITORY_META, ...terrsMap });
    }
  }, [territoriesData]);

  useEffect(() => {
    if (eventsData && eventsData.length > 0) {
      setEvents(eventsData.map((e: any) => ({
        id: e.id,
        title: e.title,
        date: e.date,
        type: e.type,
        location: e.location,
        price: e.price,
        imageUrl: e.imageUrl,
        joiningTerritories: e.joiningTerritories
      })));
    }
  }, [eventsData]);

  useEffect(() => {
    if (settingsData) {
      setContact({
        email: settingsData.email,
        phone: settingsData.phone,
        address: settingsData.address,
        motto: settingsData.motto,
        mottoTranslation: settingsData.mottoTranslation
      });
    }
  }, [settingsData]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      console.log("Starting save operation...");
      
      const leadershipPayload = leadership.map(s => ({
        slotId: s.id,
        title: s.title,
        personName: s.personName,
        nickname: s.nickname,
        notes: s.notes
      }));
      
      const territoriesPayload = Object.values(territories).map(t => ({
        id: t.id,
        name: t.name,
        color: t.color,
        leadership: t.leadership,
        contact: t.contact,
        chapters: t.chapters,
        camps: t.camps
      }));
      
      const eventsPayload = events.map(e => ({
        id: e.id,
        title: e.title,
        date: e.date,
        type: e.type,
        location: e.location,
        price: e.price,
        imageUrl: e.imageUrl || null,
        joiningTerritories: e.joiningTerritories || null
      }));
      
      const settingsPayload = {
        email: contact.email,
        phone: contact.phone,
        address: contact.address,
        motto: contact.motto,
        mottoTranslation: contact.mottoTranslation
      };
      
      const results = await Promise.all([
        fetch("/api/leadership", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(leadershipPayload) }),
        fetch("/api/territories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(territoriesPayload) }),
        fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(eventsPayload) }),
        fetch("/api/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settingsPayload) })
      ]);
      
      for (const res of results) {
        if (!res.ok) {
          const error = await res.text();
          console.error("Save failed:", error);
          throw new Error("Failed to save some data");
        }
      }
      
      console.log("Save operation completed successfully");
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leadership"] });
      queryClient.invalidateQueries({ queryKey: ["/api/territories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast.success("Site settings saved successfully!");
      setLocation("/");
    },
    onError: (error) => {
      console.error("Save error:", error);
      toast.error("Failed to save some settings. Please try again.");
    }
  });

  const handleSaveAll = () => {
    saveMutation.mutate();
  };

  const isLoading = leadershipLoading || territoriesLoading || eventsLoading || settingsLoading;

  if (authLoading) {
    return (
      <AppLayout>
        <div 
          className="min-h-screen bg-background relative flex items-center justify-center"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
            backgroundSize: 'cover',
            backgroundAttachment: 'fixed'
          }}
        >
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-gray-400 font-serif">Checking authorization...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout>
        <div 
          className="min-h-screen bg-background relative flex items-center justify-center"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
            backgroundSize: 'cover',
            backgroundAttachment: 'fixed'
          }}
        >
          <Card className="bg-[#2a1e16] border border-[#5c4033] max-w-md w-full mx-4">
            <CardHeader className="text-center">
              <LogIn className="w-16 h-16 text-primary mx-auto mb-4" />
              <CardTitle className="text-white font-display text-2xl uppercase tracking-widest">Login Required</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-gray-400 font-serif">
                You must be logged in with an administrator account to access the Admin Dashboard.
              </p>
              <Button 
                onClick={() => setLocation("/login")}
                className="bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase px-8"
                data-testid="button-login-redirect"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Go to Login
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  if (user.role < ROLE_LEVELS.SUPER_ADMIN) {
    return (
      <AppLayout>
        <div 
          className="min-h-screen bg-background relative flex items-center justify-center"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
            backgroundSize: 'cover',
            backgroundAttachment: 'fixed'
          }}
        >
          <Card className="bg-[#2a1e16] border border-red-900/50 max-w-md w-full mx-4">
            <CardHeader className="text-center">
              <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <CardTitle className="text-white font-display text-2xl uppercase tracking-widest">Access Denied</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-gray-400 font-serif">
                Only Master Administrators can access this dashboard. Your current role does not have permission.
              </p>
              <div className="flex gap-4 justify-center">
                <Button 
                  onClick={() => setLocation("/dashboard")}
                  variant="outline"
                  className="border-primary/50 text-primary"
                  data-testid="button-go-dashboard"
                >
                  My Dashboard
                </Button>
                <Button 
                  onClick={() => setLocation("/")}
                  className="bg-primary hover:bg-primary/90 text-white"
                  data-testid="button-go-home"
                >
                  Go Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div 
        className="min-h-screen bg-background relative"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
          backgroundSize: 'cover',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="container mx-auto px-6 py-20 relative z-10">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h1 className="text-4xl font-display font-bold text-white mb-2 uppercase tracking-widest">Admin Dashboard</h1>
              <p className="text-gray-400 font-serif">Manage the frontier archives and current events. Logged in as {user.name}.</p>
            </div>
            <Button 
              onClick={handleSaveAll}
              disabled={saveMutation.isPending || isLoading}
              className="bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase px-8 py-6 h-auto flex items-center gap-2 shadow-[0_0_20px_rgba(139,69,19,0.3)] border border-primary/20 disabled:opacity-50"
            >
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
          
          <Tabs defaultValue="national" className="w-full">
            <TabsList className="bg-[#3a2718]/50 border border-[#5c4033] mb-8 overflow-x-auto h-auto p-1 flex-wrap">
              <TabsTrigger value="national" className="text-gray-300 data-[state=active]:bg-[#5c4033] data-[state=active]:text-[#d4b483]">Territorial Leadership</TabsTrigger>
              <TabsTrigger value="territories" className="text-gray-300 data-[state=active]:bg-[#5c4033] data-[state=active]:text-[#d4b483]">Territory Management</TabsTrigger>
              <TabsTrigger value="events" className="text-gray-300 data-[state=active]:bg-[#5c4033] data-[state=active]:text-[#d4b483]">Events</TabsTrigger>
              <TabsTrigger value="ideas" className="text-gray-300 data-[state=active]:bg-[#5c4033] data-[state=active]:text-[#d4b483]">Request Portal</TabsTrigger>
              <TabsTrigger value="contact" className="text-gray-300 data-[state=active]:bg-[#5c4033] data-[state=active]:text-[#d4b483]">Contact Info</TabsTrigger>
              <TabsTrigger value="tools" className="text-gray-300 data-[state=active]:bg-[#5c4033] data-[state=active]:text-[#d4b483]">Admin Tools</TabsTrigger>
            </TabsList>
            
            <TabsContent value="national">
              <NationalLeadershipEditor slots={leadership} setSlots={setLeadership} />
            </TabsContent>
            
            <TabsContent value="territories">
              <TerritoryEditor territories={territories} setTerritories={setTerritories} />
            </TabsContent>

            <TabsContent value="events">
              <EventsEditor events={events} setEvents={setEvents} />
            </TabsContent>

            <TabsContent value="ideas">
              <div className="space-y-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-display font-bold text-[#d4b483] uppercase flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" /> Pending Requests
                  </h2>
                </div>
                
                {ideasLoading ? (
                  <div className="text-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                  </div>
                ) : !ideasData || ideasData.length === 0 ? (
                  <Card className="bg-[#2a1e16] border border-[#5c4033] p-12 text-center text-gray-400">
                    <p>No active requests found</p>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {ideasData.filter((i: any) => i.status === "pending").map((idea: any) => (
                      <Card 
                        key={idea.id} 
                        className="bg-[#2a1e16] border border-[#5c4033] hover:border-primary/50 cursor-pointer transition-colors overflow-hidden group"
                        onClick={() => {
                          setSelectedIdea(idea);
                          setAdminNotes(idea.adminNotes || "");
                        }}
                      >
                        <CardContent className="p-0">
                          <div className="flex">
                            <div className="w-1.5 bg-yellow-600 group-hover:bg-primary transition-colors" />
                            <div className="p-6 flex-grow flex items-center justify-between">
                              <div className="space-y-1">
                                <h4 className="text-lg font-display font-bold text-white uppercase tracking-wider">{idea.title}</h4>
                                <div className="flex items-center gap-4 text-xs text-gray-500 font-bold uppercase tracking-widest">
                                  <span>{idea.eventType}</span>
                                  <span>•</span>
                                  <span>By {idea.userName}</span>
                                  <span>•</span>
                                  <span>{new Date(idea.createdAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                              <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-primary transition-colors" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    
                    {ideasData.filter((i: any) => i.status !== "pending").length > 0 && (
                      <div className="mt-12 pt-8 border-t border-[#5c4033]/30">
                        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Past Decisions</h3>
                        <div className="grid gap-2 opacity-60">
                          {ideasData.filter((i: any) => i.status !== "pending").slice(0, 5).map((idea: any) => (
                            <div key={idea.id} className="flex items-center justify-between bg-black/20 p-3 rounded border border-[#5c4033]/20 text-sm">
                              <span className="text-white font-medium">{idea.title}</span>
                              <Badge className={`${idea.status === 'approved' ? 'bg-green-900/40 text-green-400' : 'bg-red-900/40 text-red-400'} border-none text-[10px]`}>
                                {idea.status.toUpperCase()}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="contact">
              <ContactEditor contact={contact} setContact={setContact} />
            </TabsContent>

            <TabsContent value="tools">
              <AdminToolsPanel />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Dialog open={!!selectedIdea} onOpenChange={(open) => !open && setSelectedIdea(null)}>
        <DialogContent className="bg-[#1a1410] border-[#5c4033] text-white sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display font-bold text-primary uppercase tracking-widest">
              {selectedIdea?.title}
            </DialogTitle>
            <DialogDescription className="text-gray-400 font-serif">
              Reviewing submission from {selectedIdea?.userName} ({selectedIdea?.userEmail})
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 my-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black/20 p-3 rounded border border-[#5c4033]/30">
                <Label className="text-primary text-[10px] uppercase font-bold tracking-widest block mb-1">Type</Label>
                <p className="text-sm text-white font-medium">{selectedIdea?.eventType}</p>
              </div>
              <div className="bg-black/20 p-3 rounded border border-[#5c4033]/30">
                <Label className="text-primary text-[10px] uppercase font-bold tracking-widest block mb-1">Target</Label>
                <p className="text-sm text-white font-medium">{selectedIdea?.targetAudience}</p>
              </div>
            </div>
            
            <div className="bg-black/20 p-4 rounded border border-[#5c4033]/30 space-y-2">
              <Label className="text-primary text-[10px] uppercase font-bold tracking-widest block">Description</Label>
              <p className="text-sm text-gray-200 leading-relaxed font-serif italic">
                "{selectedIdea?.description}"
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-primary text-[10px] uppercase font-bold tracking-widest block">Admin Notes / Feedback</Label>
              <Textarea 
                className="bg-black/40 border-[#5c4033]/50 text-white min-h-[100px] focus:border-primary"
                placeholder="Add notes about why this was approved or denied..."
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button 
              variant="outline" 
              className="border-red-900/50 text-red-500 hover:bg-red-900/20"
              onClick={() => ideaStatusMutation.mutate({ id: selectedIdea.id, status: "rejected", notes: adminNotes })}
              disabled={ideaStatusMutation.isPending}
            >
              <XCircle className="w-4 h-4 mr-2" /> Deny
            </Button>
            <Button 
              className="bg-green-700 hover:bg-green-600 text-white"
              onClick={() => ideaStatusMutation.mutate({ id: selectedIdea.id, status: "approved", notes: adminNotes })}
              disabled={ideaStatusMutation.isPending}
            >
              <CheckCircle className="w-4 h-4 mr-2" /> Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

// ... rest of file (Subcomponents) remains the same

// --- Subcomponents ---

function EventsEditor({ events, setEvents }: { events: Event[], setEvents: React.Dispatch<React.SetStateAction<Event[]>> }) {
  const updateEvent = (id: string, field: keyof Event, value: any) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const addEvent = () => {
    const newEvent: Event = {
      id: Date.now().toString(),
      title: "New Event",
      date: "Month Day, Year",
      type: "Trace",
      location: "Event Location",
      price: "$0.00"
    };
    setEvents([...events, newEvent]);
  };

  const removeEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-display font-bold text-[#d4b483] uppercase">Manage Events</h2>
        <Button onClick={addEvent} variant="outline" className="border-primary/50 text-primary">
          <Plus className="w-4 h-4 mr-2" /> Add Event
        </Button>
      </div>
      <div className="grid gap-6">
        {events.map((event) => (
          <Card key={event.id} className="bg-[#2a1e16] border border-[#5c4033]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Input 
                className="bg-transparent border-none text-xl font-display font-bold text-white focus-visible:ring-0 p-0 h-auto"
                value={event.title}
                onChange={e => updateEvent(event.id, 'title', e.target.value)}
              />
              <Button variant="ghost" size="sm" onClick={() => removeEvent(event.id)} className="text-red-400 hover:text-red-300 hover:bg-red-400/10">
                <Trash2 className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-400">Date</Label>
                  <Input 
                    className="bg-black/20 border-[#5c4033]/50 text-white"
                    value={event.date}
                    onChange={e => updateEvent(event.id, 'date', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400">Type</Label>
                  <select 
                    className="w-full bg-black/20 border border-[#5c4033]/50 text-white rounded-md p-2"
                    value={event.type}
                    onChange={e => updateEvent(event.id, 'type', e.target.value as any)}
                  >
                    <option value="Trace">Trace</option>
                    <option value="Rendezvous">Rendezvous</option>
                    <option value="Territorial Rendezvous">Territorial Rendezvous</option>
                    <option value="Joint Territorial">Joint Territorial</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400">Location</Label>
                  <Input 
                    className="bg-black/20 border-[#5c4033]/50 text-white"
                    value={event.location}
                    onChange={e => updateEvent(event.id, 'location', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400">Price</Label>
                  <Input 
                    className="bg-black/20 border-[#5c4033]/50 text-white"
                    value={event.price}
                    onChange={e => updateEvent(event.id, 'price', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400">Event Image</Label>
                  <div 
                    className="border-2 border-dashed border-[#5c4033]/50 rounded-lg p-4 bg-black/20 text-center hover:border-primary transition-colors cursor-pointer"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files[0];
                      if (file && file.type.startsWith('image/')) {
                        const reader = new FileReader();
                        reader.onload = (readerEvent) => {
                          updateEvent(event.id, 'imageUrl', readerEvent.target?.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.onchange = (e: any) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (readerEvent) => {
                            updateEvent(event.id, 'imageUrl', readerEvent.target?.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      };
                      input.click();
                    }}
                  >
                    {event.imageUrl ? (
                      <div className="relative group">
                        <img src={event.imageUrl} alt="Preview" className="h-20 mx-auto rounded border border-[#5c4033]" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded">
                          <span className="text-[10px] uppercase font-bold text-white">Change Image</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <Plus className="w-6 h-6 mx-auto text-gray-500" />
                        <p className="text-[10px] text-gray-500 uppercase font-bold">Drop Image or Click</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {event.type === "Joint Territorial" && (
                <div className="space-y-2">
                  <Label className="text-gray-400">Joining Territories (Comma separated)</Label>
                  <Input 
                    className="bg-black/20 border-[#5c4033]/50 text-white"
                    placeholder="Explorers, Plainsmen, etc."
                    value={event.joiningTerritories?.join(", ") || ""}
                    onChange={e => updateEvent(event.id, 'joiningTerritories', e.target.value.split(",").map(t => t.trim()))}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-gray-400">Brushfire Registration Link (optional)</Label>
                <Input 
                  className="bg-black/20 border-[#5c4033]/50 text-white"
                  placeholder="https://brushfire.com/your-event-link"
                  value={event.registrationLink || ""}
                  onChange={e => updateEvent(event.id, 'registrationLink', e.target.value)}
                />
                <p className="text-[10px] text-gray-500">If provided, users will be directed to this link to register externally.</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

interface DocFile {
  filename: string;
  size: number;
  lastModified: string;
}

function DocumentsEditor() {
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();
  
  const { data: docsData, isLoading } = useQuery({
    queryKey: ["/api/docs/list"],
    queryFn: async () => {
      const res = await fetch("/api/docs/list");
      if (!res.ok) return { files: [] };
      return res.json();
    }
  });

  const files: DocFile[] = docsData?.files || [];

  const fcfDocsManifest = [
    "8.2-Application-for-Membership-2020.pdf",
    "8.3-Application-for-Buckskin-2020.pdf",
    "8.4-Application-for-Wilderness-2020.pdf",
    "8.11-Trappers-Brigade-Application-2017.pdf",
    "FCF-Outstanding-Service-Award-Application.pdf",
    "Flame-of-Honor-Application.pdf",
    "7.4-Flame-of-Honor-Policies-and-Procedures.pdf",
    "Frontiersmen-Workbook-2023.pdf",
    "Buckskin-Workbook-2017.pdf",
    "Wilderness-Workbook-2017.pdf",
    "FCF-Mentors-Guide.pdf",
    "Scout-Application-Testing-Packet-2017.pdf",
    "8.9-Personal-Reference-Form.pdf",
    "2018-FCF-Scout-Handbook-Final.pdf",
    "8.10-Junior-Field-Advisor-Application-2015.pdf",
    "Colonial-OJF.pdf",
    "Long-Hunter-OJF.pdf",
    "Military-OJF.pdf",
    "Mountainman-OJF.pdf",
    "Professional-OJF.pdf",
    "Taos-OJF.pdf",
    "Voyager-OJF.pdf",
    "Black-Powder-Archery-Target-v2021.pdf",
    "Campsite-Judging-Form.pdf",
    "Cooking-Competition-Score-Sheet.pdf",
    "Knife-and-Blackpowder-Permission-Form.pdf",
    "Frontier-Trek-Requirements-2024.pdf"
  ];

  const uploadedSet = new Set(files.map(f => f.filename));
  const missingFiles = fcfDocsManifest.filter(f => !uploadedSet.has(f));

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    
    try {
      const res = await fetch("/api/docs/upload", {
        method: "POST",
        body: formData
      });
      if (res.ok) {
        toast.success(`Uploaded ${file.name}`);
        queryClient.invalidateQueries({ queryKey: ["/api/docs/list"] });
      } else {
        const data = await res.json();
        toast.error(data.error || "Upload failed");
      }
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (filename: string) => {
    if (!confirm(`Delete ${filename}? This cannot be undone.`)) return;
    
    try {
      const res = await fetch(`/api/docs/${encodeURIComponent(filename)}`, {
        method: "DELETE"
      });
      if (res.ok) {
        toast.success("File deleted");
        queryClient.invalidateQueries({ queryKey: ["/api/docs/list"] });
      } else {
        toast.error("Delete failed");
      }
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-display font-bold text-[#d4b483] uppercase">FCF Document Library</h2>
        <label className="cursor-pointer">
          <input type="file" accept=".pdf" onChange={handleUpload} className="hidden" disabled={uploading} />
          <Button asChild variant="outline" className="border-primary/50 text-primary" disabled={uploading}>
            <span>
              {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
              Upload PDF
            </span>
          </Button>
        </label>
      </div>

      {missingFiles.length > 0 && (
        <Card className="bg-yellow-900/20 border border-yellow-600/50">
          <CardHeader className="py-3">
            <CardTitle className="text-yellow-400 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              {missingFiles.length} documents need to be uploaded
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2">
            <div className="flex flex-wrap gap-2">
              {missingFiles.slice(0, 8).map(f => (
                <span key={f} className="text-xs bg-yellow-900/30 text-yellow-300 px-2 py-1 rounded">{f}</span>
              ))}
              {missingFiles.length > 8 && (
                <span className="text-xs text-yellow-400">+{missingFiles.length - 8} more</span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="text-center py-8 text-gray-400">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
          Loading documents...
        </div>
      ) : files.length === 0 ? (
        <Card className="bg-[#2a1e16] border border-[#5c4033]">
          <CardContent className="py-8 text-center text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No documents uploaded yet</p>
            <p className="text-sm mt-2">Upload PDFs to populate the document library</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {files.map((file) => (
            <Card key={file.filename} className="bg-[#2a1e16] border border-[#5c4033]">
              <CardContent className="py-3 px-4 flex items-center gap-4">
                <div className="flex items-center gap-2 text-green-500">
                  <Check className="w-4 h-4" />
                  <FileText className="w-5 h-5" />
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-white font-medium truncate">{file.filename}</p>
                  <p className="text-xs text-gray-500">
                    {formatSize(file.size)} • Last modified: {new Date(file.lastModified).toLocaleDateString()}
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                  onClick={() => handleDelete(file.filename)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ContactEditor({ contact, setContact }: { contact: ContactInfo, setContact: React.Dispatch<React.SetStateAction<ContactInfo>> }) {
  return (
    <Card className="bg-[#2a1e16] border border-[#5c4033]">
      <CardHeader>
        <CardTitle className="text-white font-display text-xl uppercase tracking-widest">Global Site Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="text-gray-400">Public Email</Label>
            <Input 
              className="bg-black/20 border-[#5c4033]/50 text-white"
              value={contact.email}
              onChange={e => setContact({ ...contact, email: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-gray-400">Phone Number</Label>
            <Input 
              className="bg-black/20 border-[#5c4033]/50 text-white"
              value={contact.phone}
              onChange={e => setContact({ ...contact, phone: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-gray-400">Office Address</Label>
          <Input 
            className="bg-black/20 border-[#5c4033]/50 text-white"
            value={contact.address}
            onChange={e => setContact({ ...contact, address: e.target.value })}
          />
        </div>
        <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-[#5c4033]/30">
          <div className="space-y-2">
            <Label className="text-gray-400">FCF Motto (Latin)</Label>
            <Input 
              className="bg-black/20 border-[#5c4033]/50 text-white font-serif italic"
              value={contact.motto}
              onChange={e => setContact({ ...contact, motto: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-gray-400">Motto Translation</Label>
            <Input 
              className="bg-black/20 border-[#5c4033]/50 text-white"
              value={contact.mottoTranslation}
              onChange={e => setContact({ ...contact, mottoTranslation: e.target.value })}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function NationalLeadershipEditor({ slots, setSlots }: { slots: Slot[], setSlots: React.Dispatch<React.SetStateAction<Slot[]>> }) {
  const handleFieldChange = (id: string, field: keyof Slot, value: string) => {
    setSlots(current => 
      current.map(slot => 
        slot.id === id ? { ...slot, [field]: value } : slot
      )
    );
  };

  const handleReset = () => {
    if (confirm("Reset to default?")) {
      setSlots(DEFAULT_LEADERSHIP_SLOTS);
      toast.info("Reset to defaults (click save to finalize)");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="outline" onClick={handleReset} className="border-red-900/50 text-red-400">
          <RefreshCw className="w-4 h-4 mr-2" /> Reset Defaults
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {slots.map((slot) => (
          <LeadershipSlotCard
            key={slot.id}
            slot={slot}
            isEditing={true}
            onChange={handleFieldChange}
          />
        ))}
      </div>
    </div>
  );
}

function TerritoryEditor({ territories, setTerritories }: { territories: Record<string, TerritoryMeta>, setTerritories: React.Dispatch<React.SetStateAction<Record<string, TerritoryMeta>>> }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const updateTerritory = (tId: string, newData: TerritoryMeta) => {
    setTerritories(prev => ({
      ...prev,
      [tId]: newData
    }));
  };

  return (
    <div className="space-y-4 pb-20">
      {Object.values(territories).filter(t => t.id !== 'unassigned').map(territory => (
        <Card key={territory.id} className="bg-[#2a1e16] border border-[#5c4033]">
          <CardHeader 
            className="cursor-pointer hover:bg-white/5 transition-colors flex flex-row items-center justify-between"
            onClick={() => setExpanded(expanded === territory.id ? null : territory.id)}
          >
            <div className="flex items-center gap-3">
               <div className="w-4 h-4 rounded-full" style={{ backgroundColor: territory.color }}></div>
               <CardTitle className="text-white font-display text-xl">{territory.name}</CardTitle>
            </div>
            {expanded === territory.id ? <ChevronDown className="text-[#5c4033]" /> : <ChevronRight className="text-[#5c4033]" />}
          </CardHeader>
          
          {expanded === territory.id && (
            <CardContent className="pt-0 space-y-6">
               <div className="grid grid-cols-2 gap-4 border-t border-[#5c4033]/30 pt-4">
                  <div>
                    <Label className="text-gray-400">Email</Label>
                    <Input 
                      className="bg-black/20 border-[#5c4033]/50 text-white"
                      value={territory.contact.email}
                      onChange={e => updateTerritory(territory.id, {
                        ...territory,
                        contact: { ...territory.contact, email: e.target.value }
                      })}
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">Phone</Label>
                    <Input 
                      className="bg-black/20 border-[#5c4033]/50 text-white"
                      value={territory.contact.phone}
                      onChange={e => updateTerritory(territory.id, {
                        ...territory,
                        contact: { ...territory.contact, phone: e.target.value }
                      })}
                    />
                  </div>
               </div>

               <div className="border-t border-[#5c4033]/30 pt-4">
                 <h3 className="text-[#d4b483] font-bold mb-4 uppercase tracking-widest text-sm">Leadership Roles</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {(Array.isArray(territory.leadership) ? territory.leadership : []).map((role, idx) => (
                     <div key={idx} className="bg-black/20 p-3 rounded border border-[#5c4033]/30">
                        <Label className="text-[#d4b483] text-xs uppercase mb-2 block">{role.role}</Label>
                        <div className="space-y-2">
                           <Input 
                             placeholder="Name"
                             className="h-8 bg-transparent border-[#5c4033]/30 text-white text-sm"
                             value={role.name}
                             onChange={e => {
                               const newL = [...territory.leadership];
                               newL[idx] = { ...newL[idx], name: e.target.value };
                               updateTerritory(territory.id, { ...territory, leadership: newL });
                             }}
                           />
                           <div className="grid grid-cols-2 gap-2">
                             <Input 
                                placeholder="FCF Name"
                                className="h-8 bg-transparent border-[#5c4033]/30 text-white text-xs"
                                value={role.fcfName || ""}
                                onChange={e => {
                                  const newL = [...territory.leadership];
                                  newL[idx] = { ...newL[idx], fcfName: e.target.value };
                                  updateTerritory(territory.id, { ...territory, leadership: newL });
                                }}
                             />
                             <Input 
                                placeholder="Notes"
                                className="h-8 bg-transparent border-[#5c4033]/30 text-white text-xs"
                                value={role.notes || ""}
                                onChange={e => {
                                  const newL = [...territory.leadership];
                                  newL[idx] = { ...newL[idx], notes: e.target.value };
                                  updateTerritory(territory.id, { ...territory, leadership: newL });
                                }}
                             />
                           </div>
                        </div>
                     </div>
                   ))}
                 </div>
               </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}

function AdminToolsPanel() {
  const [, setLocation] = useLocation();
  
  const tools = [
    {
      title: "Library Health",
      description: "Manage FCF document library, upload PDFs, and track sync status",
      path: "/admin/library",
      icon: FileText
    },
    {
      title: "Site Hero Image",
      description: "Upload and manage the main hero image for the website",
      path: "/admin/site-image",
      icon: Upload
    }
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-display font-bold text-[#d4b483] uppercase">Admin Tools</h2>
      <div className="grid md:grid-cols-2 gap-6">
        {tools.map((tool) => (
          <Card 
            key={tool.path} 
            className="bg-[#2a1e16] border border-[#5c4033] hover:border-primary/50 cursor-pointer transition-colors"
            onClick={() => setLocation(tool.path)}
            data-testid={`card-admin-tool-${tool.path.replace(/\//g, '-')}`}
          >
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="p-3 bg-primary/20 rounded-lg">
                <tool.icon className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-white font-display text-lg">{tool.title}</CardTitle>
                <p className="text-gray-400 text-sm mt-1">{tool.description}</p>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
