import { useState, useEffect } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { X, LogIn, Loader2, CheckCircle } from "lucide-react";
import { DEFAULT_EVENTS, Event } from "@/data/siteSettings";
import { useAuth } from "@/hooks/use-auth";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

export default function Register() {
  const [match, params] = useRoute("/register/:id");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    chapter: "",
    outpost: ""
  });

  const { data: eventsData } = useQuery({
    queryKey: ["/api/events"],
    queryFn: async () => {
      const res = await fetch("/api/events");
      if (!res.ok) return [];
      return res.json();
    }
  });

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

  const event = events.find((e: Event) => e.id === params?.id) || null;

  const { data: existingRegistration, isLoading: registrationLoading } = useQuery({
    queryKey: [`/api/events/${params?.id}/my-registration`],
    queryFn: async () => {
      const res = await fetch(`/api/events/${params?.id}/my-registration`);
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!user && !!params?.id
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        chapter: "",
        outpost: user.outpostNumber || ""
      });
    }
  }, [user]);

  const registerMutation = useMutation({
    mutationFn: async (data: { name: string; email: string; chapter: string; outpost: string }) => {
      const res = await fetch(`/api/events/${params?.id}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to register");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/events/${params?.id}/my-registration`] });
      toast.success(`Registration confirmed for ${event?.title}!`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(formData);
  };

  const handleClose = () => {
    setLocation("/events");
  };

  if (authLoading) {
    return (
      <AppLayout>
        <div 
          className="min-h-screen bg-background relative flex items-center justify-center"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${woodTexture})`,
            backgroundSize: 'cover'
          }}
        >
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-gray-400 font-serif">Loading...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout>
        <div 
          className="min-h-screen bg-background relative flex items-center justify-center py-20 px-4"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${woodTexture})`,
            backgroundSize: 'cover'
          }}
        >
          <Card className="w-full max-w-md bg-[#2a1e16] border border-[#5c4033] text-white">
            <CardHeader className="text-center">
              <LogIn className="w-16 h-16 text-primary mx-auto mb-4" />
              <CardTitle className="text-2xl font-display uppercase tracking-widest">Login Required</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-gray-400 font-serif">
                You must be logged in to register for events. Please login or create an account to continue.
              </p>
              <div className="flex gap-4 justify-center">
                <Link href={`/login?returnTo=/register/${params?.id}`}>
                  <Button className="bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase px-6" data-testid="button-login">
                    <LogIn className="w-4 h-4 mr-2" />
                    Login
                  </Button>
                </Link>
                <Link href={`/signup?returnTo=/register/${params?.id}`}>
                  <Button variant="outline" className="border-primary/50 text-primary font-bold tracking-widest uppercase px-6" data-testid="button-signup">
                    Sign Up
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  if (!event) return null;

  const isAlreadyRegistered = existingRegistration || registerMutation.isSuccess;

  return (
    <AppLayout>
      <div 
        className="min-h-screen bg-background relative flex items-center justify-center py-20 px-4"
        onClick={handleClose}
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${woodTexture})`,
          backgroundSize: 'cover'
        }}
      >
        <Card 
          className="w-full max-w-lg bg-[#2a1e16] border border-[#5c4033] text-white relative z-10"
          onClick={e => e.stopPropagation()}
        >
          <button 
            onClick={handleClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors p-1"
          >
            <X className="w-6 h-6" />
          </button>
          <CardHeader>
            <div className="flex justify-between items-start mr-8">
              <div>
                <p className="text-primary font-bold uppercase tracking-widest text-xs mb-1">{event.type}</p>
                <CardTitle className="text-3xl font-display font-bold">{event.title}</CardTitle>
              </div>
              <div className="text-right">
                <p className="text-2xl font-display font-bold text-[#d4b483]">{event.price}</p>
                <p className="text-xs text-gray-400 uppercase tracking-widest">{event.date}</p>
              </div>
            </div>
            <p className="text-gray-300 italic mt-2">Location: {event.location}</p>
          </CardHeader>
          <CardContent>
            {isAlreadyRegistered ? (
              <div className="text-center py-8">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-2xl font-display font-bold text-white mb-2">You're Registered!</h3>
                <p className="text-gray-400 mb-6">
                  You've successfully registered for {event.title}. We'll send you more details as the event approaches.
                </p>
                <Button onClick={handleClose} variant="outline" className="border-primary/50 text-primary">
                  Back to Events
                </Button>
              </div>
            ) : registrationLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input 
                    required
                    className="bg-black/20 border-[#5c4033]/50 text-white"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    data-testid="input-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input 
                    required
                    type="email"
                    className="bg-black/20 border-[#5c4033]/50 text-white"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    data-testid="input-email"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Chapter</Label>
                    <Input 
                      className="bg-black/20 border-[#5c4033]/50 text-white"
                      value={formData.chapter}
                      onChange={e => setFormData({...formData, chapter: e.target.value})}
                      data-testid="input-chapter"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Outpost #</Label>
                    <Input 
                      className="bg-black/20 border-[#5c4033]/50 text-white"
                      value={formData.outpost}
                      onChange={e => setFormData({...formData, outpost: e.target.value})}
                      data-testid="input-outpost"
                    />
                  </div>
                </div>
                <Button 
                  type="submit" 
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase py-6 mt-4"
                  disabled={registerMutation.isPending}
                  data-testid="button-confirm-registration"
                >
                  {registerMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Registering...</>
                  ) : (
                    "Confirm Registration"
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
