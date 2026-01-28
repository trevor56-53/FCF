import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DEFAULT_EVENTS, Event } from "@/data/siteSettings";
import { useAuth } from "@/hooks/use-auth";
import { LogIn, Heart, ChevronRight, ChevronDown, Lightbulb, ExternalLink, Users, Loader2, Plus, ClipboardList, BookOpen, ImageIcon, X, Trash2 } from "lucide-react";
import { toast } from "sonner";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";
import { EventStandards } from "@/components/EventStandards";
import { ROLE_LEVELS } from "@shared/permissions";
import type { EventRegistration } from "@shared/schema";

// Parse event date string like "Oct 12-14, 2026" or "Jan 15-17, 2027" to get the end date
function parseEventEndDate(dateStr: string): Date | null {
  try {
    // Match patterns like "Oct 12-14, 2026" or "Nov 05-07, 2026"
    const match = dateStr.match(/([A-Za-z]+)\s+\d+[-–](\d+),?\s+(\d{4})/);
    if (match) {
      const [, month, endDay, year] = match;
      const dateString = `${month} ${endDay}, ${year}`;
      return new Date(dateString);
    }
    // Fallback: try parsing the whole string
    return new Date(dateStr);
  } catch {
    return null;
  }
}

function isEventPast(dateStr: string): boolean {
  const endDate = parseEventEndDate(dateStr);
  if (!endDate || isNaN(endDate.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return endDate < today;
}

export default function EventsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showPlanningDropdown, setShowPlanningDropdown] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    type: "Trace",
    location: "",
    price: "",
    registrationLink: ""
  });
  const [eventImageFile, setEventImageFile] = useState<File | null>(null);
  const [eventImagePreview, setEventImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const { data: eventsData } = useQuery({
    queryKey: ["/api/events"],
    queryFn: async () => {
      const res = await fetch("/api/events");
      if (!res.ok) return [];
      return res.json();
    }
  });

  const isEditor = user && user.role >= ROLE_LEVELS.TERRITORY_LEADER;
  const canAddEvent = user && user.role >= ROLE_LEVELS.CHAPTER_LEADER;

  const uploadEventImage = async (file: File): Promise<string | null> => {
    try {
      setUploadingImage(true);
      const urlRes = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          contentType: file.type
        })
      });
      
      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      
      const { uploadURL, objectPath } = await urlRes.json();
      
      const uploadRes = await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type }
      });
      
      if (!uploadRes.ok) throw new Error("Failed to upload image");
      
      return objectPath;
    } catch (error) {
      console.error("Image upload failed:", error);
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const addEventMutation = useMutation({
    mutationFn: async (eventData: typeof newEvent & { imageUrl?: string | null }) => {
      let imageUrl = eventData.imageUrl || null;
      
      if (eventImageFile) {
        const uploadedPath = await uploadEventImage(eventImageFile);
        if (uploadedPath) {
          imageUrl = `/objects${uploadedPath}`;
        }
      }

      const res = await fetch("/api/events/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: `e${Date.now()}`,
          title: eventData.title,
          date: eventData.date,
          type: eventData.type,
          location: eventData.location,
          price: eventData.price,
          imageUrl,
          joiningTerritories: null,
          registrationLink: eventData.registrationLink || null
        })
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to create event");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast.success("Event created successfully!");
      setShowAddEventModal(false);
      setNewEvent({ title: "", date: "", type: "Trace", location: "", price: "", registrationLink: "" });
      setEventImageFile(null);
      setEventImagePreview(null);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create event");
    }
  });

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be less than 5MB");
        return;
      }
      setEventImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEventImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearEventImage = () => {
    setEventImageFile(null);
    setEventImagePreview(null);
  };

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      const res = await fetch(`/api/events/${eventId}`, { method: "DELETE" });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to delete event");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast.success("Event deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete event");
    }
  });

  const handleDeleteEvent = (eventId: string, eventTitle: string) => {
    if (confirm(`Are you sure you want to delete "${eventTitle}"? This cannot be undone.`)) {
      deleteEventMutation.mutate(eventId);
    }
  };

  const { data: registrations, isLoading: registrationsLoading, error: registrationsError } = useQuery<EventRegistration[]>({
    queryKey: [`/api/events/${selectedEventId}/registrations`],
    queryFn: async () => {
      const res = await fetch(`/api/events/${selectedEventId}/registrations`);
      if (res.status === 401 || res.status === 403) {
        throw new Error("unauthorized");
      }
      if (!res.ok) {
        throw new Error("fetch_failed");
      }
      return res.json();
    },
    enabled: !!selectedEventId && isEditor,
    retry: false
  });
  
  const selectedEvent = eventsData?.find((e: any) => e.id === selectedEventId);

  const allEvents: Event[] = eventsData && eventsData.length > 0 
    ? eventsData.map((e: any) => ({
        id: e.id,
        title: e.title,
        date: e.date,
        type: e.type,
        location: e.location,
        price: e.price,
        imageUrl: e.imageUrl,
        joiningTerritories: e.joiningTerritories,
        registrationLink: e.registrationLink
      }))
    : DEFAULT_EVENTS;
  
  // Filter out past events
  const events = allEvents.filter(event => !isEventPast(event.date));

  return (
    <ProtectedPage title="Events Access" description="Login to view upcoming events and register.">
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
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-display font-bold text-white mb-4">Upcoming Events</h1>
            <p className="text-gray-400 font-serif text-lg">Join the brotherhood in the next frontier gathering.</p>
            
            {canAddEvent && (
              <Button 
                className="mt-6 bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase"
                onClick={() => setShowAddEventModal(true)}
                data-testid="button-add-event"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Event
              </Button>
            )}
          </div>

          {/* How to Plan an Event - collapsible dropdown */}
          <div className="max-w-4xl mx-auto mb-12">
            <button
              onClick={() => setShowPlanningDropdown(!showPlanningDropdown)}
              className="w-full bg-stone-900/70 rounded-xl border border-amber-700/50 p-5 flex items-center justify-between hover:bg-stone-900/90 transition-colors"
              data-testid="button-planning-dropdown"
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-6 h-6 text-amber-400" />
                <h3 className="text-lg font-display font-bold text-amber-100">How to Plan an Event</h3>
              </div>
              <ChevronDown className={`w-5 h-5 text-amber-400 transition-transform ${showPlanningDropdown ? 'rotate-180' : ''}`} />
            </button>
            
            {showPlanningDropdown && (
              <div className="mt-2 space-y-3 bg-stone-900/50 rounded-xl border border-stone-700 p-4">
                {/* Event Standards */}
                <div className="bg-stone-800/50 rounded-lg border border-stone-600 p-4">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <ClipboardList className="w-5 h-5 text-blue-400" />
                      <div>
                        <h4 className="font-semibold text-white">Event Standards</h4>
                        <p className="text-stone-400 text-sm">Guidelines and requirements for FCF events</p>
                      </div>
                    </div>
                    <Link href="/event-standards">
                      <Button variant="outline" size="sm" className="border-stone-600 text-stone-300 hover:bg-stone-700" data-testid="button-event-standards">
                        View Standards
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Have an Event Idea? */}
                <div className="bg-amber-900/20 rounded-lg border border-amber-700/30 p-4">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <Lightbulb className="w-5 h-5 text-amber-400" />
                      <div>
                        <h4 className="font-semibold text-white">Have an Event Idea?</h4>
                        <p className="text-stone-400 text-sm">Share your ideas for future FCF events with leadership</p>
                      </div>
                    </div>
                    <Link href="/event-ideas">
                      <Button size="sm" className="bg-amber-700 hover:bg-amber-600 text-white" data-testid="button-event-ideas">
                        Submit Idea
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* FCF Family Weekend */}
                <div className="bg-pink-900/20 rounded-lg border border-pink-700/30 p-4">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <Heart className="w-5 h-5 text-pink-400" />
                      <div>
                        <h4 className="font-semibold text-white">FCF Family Weekend</h4>
                        <p className="text-stone-400 text-sm">Planning template for family-friendly FCF events</p>
                      </div>
                    </div>
                    <Link href="/family-weekend">
                      <Button variant="outline" size="sm" className="border-stone-600 text-stone-300 hover:bg-stone-700" data-testid="button-family-weekend">
                        View Template
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Event Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {events.map((event) => (
              <div key={event.id} className="group bg-[#2a1e16] border border-[#5c4033] rounded-lg overflow-hidden hover:border-primary transition-all flex flex-col h-full shadow-2xl">
                <div className="h-56 relative overflow-hidden">
                  {event.imageUrl ? (
                    <img 
                      src={event.imageUrl} 
                      alt={event.title} 
                      className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-secondary/30 flex items-center justify-center">
                      <span className="text-[#5c4033] font-display text-2xl uppercase tracking-widest">{event.type}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2a1e16] to-transparent opacity-80" />
                  <div className="absolute bottom-4 left-4">
                    <span className="bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">{event.type}</span>
                  </div>
                  {canAddEvent && (
                    <button
                      onClick={() => handleDeleteEvent(event.id, event.title)}
                      className="absolute top-3 right-3 bg-red-600/80 hover:bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete event"
                      data-testid={`button-delete-event-${event.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                
                <div className="p-6 flex-grow flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-display font-bold text-white leading-none">{event.title}</h3>
                    <span className="text-[#d4b483] font-bold">{event.price}</span>
                  </div>
                  
                  <div className="space-y-2 mb-6 text-sm">
                    <div className="flex justify-between border-b border-[#5c4033]/30 pb-1">
                      <span className="text-gray-400 uppercase tracking-tighter">Date</span>
                      <span className="text-white font-medium">{event.date}</span>
                    </div>
                    <div className="flex justify-between border-b border-[#5c4033]/30 pb-1">
                      <span className="text-gray-400 uppercase tracking-tighter">Location</span>
                      <span className="text-white font-medium">{event.location}</span>
                    </div>
                  </div>

                  {event.joiningTerritories && event.joiningTerritories.length > 0 && (
                    <div className="mb-6">
                      <p className="text-[10px] text-gray-500 uppercase font-bold mb-2">Joining Territories:</p>
                      <div className="flex flex-wrap gap-1">
                        {event.joiningTerritories.map(t => (
                          <span key={t} className="text-[10px] bg-black/40 px-2 py-0.5 rounded text-[#d4b483] border border-[#5c4033]/50">{t}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-auto space-y-2">
                    {(event as any).registrationLink ? (
                      <a href={(event as any).registrationLink} target="_blank" rel="noopener noreferrer">
                        <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase py-6 flex items-center justify-center gap-2" data-testid={`button-register-${event.id}`}>
                          Register on Brushfire
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </a>
                    ) : user ? (
                      <Link href={`/register/${event.id}`}>
                        <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase py-6" data-testid={`button-register-${event.id}`}>
                          Register for Event
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/login?returnTo=/register/${event.id}`}>
                        <Button className="w-full bg-secondary hover:bg-secondary/90 text-white font-bold tracking-widest uppercase py-6 flex items-center justify-center gap-2" data-testid={`button-login-to-register-${event.id}`}>
                          <LogIn className="w-4 h-4" />
                          Login to Register
                        </Button>
                      </Link>
                    )}
                    
                    {isEditor && !(event as any).registrationLink && (
                      <Button 
                        variant="outline" 
                        className="w-full border-stone-600 text-stone-300 hover:bg-stone-800 flex items-center justify-center gap-2"
                        onClick={() => setSelectedEventId(event.id)}
                        data-testid={`button-view-registrations-${event.id}`}
                      >
                        <Users className="w-4 h-4" />
                        View Registrations
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Registrations Modal */}
      <Dialog open={!!selectedEventId} onOpenChange={() => setSelectedEventId(null)}>
        <DialogContent className="bg-stone-900 border-stone-700 text-white max-w-2xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-display">
              Registrations for {selectedEvent?.title}
            </DialogTitle>
          </DialogHeader>
          
          {registrationsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : registrationsError ? (
            <div className="text-center py-12 text-stone-500">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>{(registrationsError as Error).message === "unauthorized" 
                ? "You don't have permission to view registrations." 
                : "Failed to load registrations. Please try again."}
              </p>
            </div>
          ) : !registrations || registrations.length === 0 ? (
            <div className="text-center py-12 text-stone-500">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>No registrations yet for this event.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-stone-400 text-sm">{registrations.length} registered</p>
              <div className="divide-y divide-stone-700">
                {registrations.map((reg) => (
                  <div key={reg.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">{reg.name}</p>
                      <p className="text-sm text-stone-400">{reg.email}</p>
                      <div className="flex gap-4 text-xs text-stone-500 mt-1">
                        {reg.chapter && <span>Chapter: {reg.chapter}</span>}
                        {reg.outpost && <span>Outpost: {reg.outpost}</span>}
                      </div>
                    </div>
                    <p className="text-xs text-stone-500">
                      {new Date(reg.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Event Modal */}
      <Dialog open={showAddEventModal} onOpenChange={setShowAddEventModal}>
        <DialogContent className="bg-stone-900 border-stone-700 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-display">Add New Event</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={(e) => { e.preventDefault(); addEventMutation.mutate(newEvent); }} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-stone-300">Event Title</Label>
              <Input 
                required
                className="bg-stone-800 border-stone-600 text-white"
                value={newEvent.title}
                onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                placeholder="e.g., National Trace"
                data-testid="input-event-title"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-stone-300">Date</Label>
              <Input 
                required
                className="bg-stone-800 border-stone-600 text-white"
                value={newEvent.date}
                onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                placeholder="e.g., Oct 12-14, 2026"
                data-testid="input-event-date"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-stone-300">Event Type</Label>
                <select 
                  className="w-full bg-stone-800 border border-stone-600 text-white rounded-md px-3 py-2"
                  value={newEvent.type}
                  onChange={e => setNewEvent({...newEvent, type: e.target.value})}
                  data-testid="select-event-type"
                >
                  <option value="Trace">Trace</option>
                  <option value="Rendezvous">Rendezvous</option>
                  <option value="Joint Territorial">Joint Territorial</option>
                  <option value="Training">Training</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <Label className="text-stone-300">Price</Label>
                <Input 
                  required
                  className="bg-stone-800 border-stone-600 text-white"
                  value={newEvent.price}
                  onChange={e => setNewEvent({...newEvent, price: e.target.value})}
                  placeholder="e.g., $45.00"
                  data-testid="input-event-price"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-stone-300">Location</Label>
              <Input 
                required
                className="bg-stone-800 border-stone-600 text-white"
                value={newEvent.location}
                onChange={e => setNewEvent({...newEvent, location: e.target.value})}
                placeholder="e.g., Eagle Rock Outpost"
                data-testid="input-event-location"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-stone-300">Registration Link (optional)</Label>
              <Input 
                className="bg-stone-800 border-stone-600 text-white"
                value={newEvent.registrationLink}
                onChange={e => setNewEvent({...newEvent, registrationLink: e.target.value})}
                placeholder="e.g., https://brushfire.com/event/..."
                data-testid="input-event-registration-link"
              />
              <p className="text-xs text-stone-500">Leave empty to use internal registration</p>
            </div>

            <div className="space-y-2">
              <Label className="text-stone-300">Event Image (optional)</Label>
              {eventImagePreview ? (
                <div className="relative">
                  <img 
                    src={eventImagePreview} 
                    alt="Event preview" 
                    className="w-full h-40 object-cover rounded-lg border border-stone-600"
                  />
                  <button
                    type="button"
                    onClick={clearEventImage}
                    className="absolute top-2 right-2 bg-red-600 hover:bg-red-500 text-white p-1 rounded-full"
                    data-testid="button-remove-image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-32 bg-stone-800 border-2 border-dashed border-stone-600 rounded-lg cursor-pointer hover:border-amber-500 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <ImageIcon className="w-8 h-8 text-stone-500 mb-2" />
                    <p className="text-sm text-stone-400">Click to upload an image</p>
                    <p className="text-xs text-stone-500">PNG, JPG up to 5MB</p>
                  </div>
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleImageSelect}
                    data-testid="input-event-image"
                  />
                </label>
              )}
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                className="flex-1 border-stone-600 text-stone-300"
                onClick={() => setShowAddEventModal(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1 bg-primary hover:bg-primary/90"
                disabled={addEventMutation.isPending || uploadingImage}
                data-testid="button-submit-event"
              >
                {(addEventMutation.isPending || uploadingImage) ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {uploadingImage ? "Uploading Image..." : "Create Event"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AppLayout>
    </ProtectedPage>
  );
}
