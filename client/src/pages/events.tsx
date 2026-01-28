import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DEFAULT_EVENTS, Event } from "@/data/siteSettings";
import { useAuth } from "@/hooks/use-auth";
import { LogIn, Heart, ChevronRight, Lightbulb, ExternalLink, Users, Loader2 } from "lucide-react";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";
import { EventStandards } from "@/components/EventStandards";
import { ROLE_LEVELS } from "@shared/permissions";
import type { EventRegistration } from "@shared/schema";

export default function EventsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  
  const { data: eventsData } = useQuery({
    queryKey: ["/api/events"],
    queryFn: async () => {
      const res = await fetch("/api/events");
      if (!res.ok) return [];
      return res.json();
    }
  });

  const isEditor = user && user.role >= ROLE_LEVELS.TERRITORY_LEADER;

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

  const events: Event[] = eventsData && eventsData.length > 0 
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
          </div>

          {/* FCF Family Weekend and Event Ideas - at the top */}
          <div className="max-w-4xl mx-auto space-y-4 mb-12">
            <div className="bg-stone-900/50 rounded-xl border border-stone-700 p-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <Heart className="w-6 h-6 text-pink-400" />
                  <div>
                    <h3 className="text-lg font-display font-bold text-white">FCF Family Weekend</h3>
                    <p className="text-stone-400 text-sm">Planning template for family-friendly FCF events</p>
                  </div>
                </div>
                <Link href="/family-weekend">
                  <Button variant="outline" className="border-stone-600 text-stone-300 hover:bg-stone-800" data-testid="button-family-weekend">
                    View Template
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="bg-amber-900/20 rounded-xl border border-amber-700/30 p-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <Lightbulb className="w-6 h-6 text-amber-400" />
                  <div>
                    <h3 className="text-lg font-display font-bold text-white">Have an Event Idea?</h3>
                    <p className="text-stone-400 text-sm">Share your ideas for future FCF events with leadership</p>
                  </div>
                </div>
                <Link href="/event-ideas">
                  <Button className="bg-amber-700 hover:bg-amber-600 text-white" data-testid="button-event-ideas">
                    Submit Idea
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Event Standards - visible only to editors */}
          {isEditor && (
            <div className="max-w-4xl mx-auto mb-12">
              <EventStandards />
            </div>
          )}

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
    </AppLayout>
    </ProtectedPage>
  );
}
