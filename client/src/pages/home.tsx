import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Flame, LogIn, Loader2, CheckCircle, Heart, Shield, Users, Star, Award } from "lucide-react";
import heroImage from "@assets/generated_images/dark_forest_campfire_scene_with_rugged_atmosphere.png";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";
import { DEFAULT_EVENTS, Event } from "@/data/siteSettings";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    interests: [] as string[]
  });
  const [submitted, setSubmitted] = useState(false);

  const contactMutation = useMutation({
    mutationFn: async (data: { name: string; email: string; interests: string[] }) => {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      setSubmitted(true);
      setContactForm({ name: "", email: "", interests: [] });
      toast({ title: "Message Sent!", description: "We'll be in touch soon." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to send message. Please try again.", variant: "destructive" });
    }
  });

  const handleInterestChange = (interest: string, checked: boolean) => {
    setContactForm(prev => ({
      ...prev,
      interests: checked 
        ? [...prev.interests, interest]
        : prev.interests.filter(i => i !== interest)
    }));
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email) {
      toast({ title: "Error", description: "Please fill in your name and email.", variant: "destructive" });
      return;
    }
    contactMutation.mutate(contactForm);
  };
  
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
        joiningTerritories: e.joiningTerritories
      }))
    : DEFAULT_EVENTS;

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden -mt-28 md:-mt-32">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt="Campfire in dark forest" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-0 bg-black/30" />
        </div>

        <div className="relative z-10 container mx-auto px-6 text-center max-w-4xl pt-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-primary font-bold tracking-[0.2em] uppercase text-sm mb-4">Frontiersmen Camping Fellowship</h2>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold text-white mb-6 leading-[0.9] drop-shadow-2xl">
              Keep the <span className="text-primary">Spirit</span> of the Frontier <span className="italic font-serif font-normal text-white/80">Alive</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 mb-10 font-serif max-w-2xl mx-auto leading-relaxed shadow-black drop-shadow-md">
              Brotherhood. Skills. Service.
            </p>
            <p className="text-gray-300 mb-12 max-w-xl mx-auto hidden md:block">
              A special program of Royal Rangers that develops men and boys through frontier skills, Christian brotherhood, and meaningful service.
            </p>
            
            <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
              <Link href="/what-is-fcf">
                <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/10 font-bold tracking-wider uppercase px-8 py-6 text-lg rounded-sm" data-testid="button-what-is-fcf">
                  What is FCF?
                </Button>
              </Link>
              <Link href="/for-parents">
                <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10 font-bold tracking-wider uppercase px-8 py-6 text-lg rounded-sm" data-testid="button-for-parents-hero">
                  <Heart className="w-5 h-5 mr-2" />
                  For Parents
                </Button>
              </Link>
              <Link href={user ? "/trail" : "/trail?preview=true"}>
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold tracking-wider uppercase px-8 py-6 text-lg rounded-sm shadow-[0_0_20px_rgba(234,88,12,0.3)] border border-white/20" data-testid="button-start-trail">
                  {user ? "Start the Trail" : "Explore the Trail"}
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Choose Your Path Section */}
      <section className="py-12 bg-stone-900/50 border-y border-stone-800">
        <div className="container mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-display font-bold text-white mb-2">Choose Your Path</h2>
            <p className="text-stone-400">Find the information that's right for you</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Link href="/for-boys">
              <div className="group p-6 bg-gradient-to-br from-amber-900/30 to-amber-800/20 rounded-xl border border-amber-700/30 hover:border-amber-500/50 transition-all cursor-pointer text-center" data-testid="card-boys-path">
                <div className="w-16 h-16 bg-amber-900/50 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Star className="w-8 h-8 text-amber-400" />
                </div>
                <h3 className="text-xl font-display font-bold text-white mb-2">Boys Start Here</h3>
                <p className="text-sm text-stone-400">Adventure, skills, and brotherhood await</p>
              </div>
            </Link>
            <Link href="/for-parents">
              <div className="group p-6 bg-gradient-to-br from-stone-800/50 to-stone-900/50 rounded-xl border border-stone-700 hover:border-amber-500/50 transition-all cursor-pointer text-center" data-testid="card-parents-path">
                <div className="w-16 h-16 bg-stone-800 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Heart className="w-8 h-8 text-amber-400" />
                </div>
                <h3 className="text-xl font-display font-bold text-white mb-2">Parents Start Here</h3>
                <p className="text-sm text-stone-400">Learn about FCF and safety</p>
              </div>
            </Link>
            <Link href="/for-leaders">
              <div className="group p-6 bg-gradient-to-br from-stone-800/50 to-stone-900/50 rounded-xl border border-stone-700 hover:border-amber-500/50 transition-all cursor-pointer text-center" data-testid="card-leaders-path">
                <div className="w-16 h-16 bg-stone-800 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Award className="w-8 h-8 text-amber-400" />
                </div>
                <h3 className="text-xl font-display font-bold text-white mb-2">Leaders Start Here</h3>
                <p className="text-sm text-stone-400">Tools and responsibilities for mentors</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Events */}
      <section className="py-24 bg-background" id="events">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div>
              <h2 className="text-primary font-bold tracking-widest uppercase text-sm mb-3">Join the Adventure</h2>
              <h3 className="text-4xl font-display font-bold text-white">Upcoming Events</h3>
            </div>
            <Button variant="outline" className="text-white border-white/20 hover:bg-white/5">View All Events</Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, i) => (
              <div key={event.id || i} className="group bg-card border border-white/5 rounded-lg overflow-hidden hover:border-primary/50 transition-all">
                <div className="h-48 bg-secondary/30 relative">
                  {/* Background Image */}
                  {event.imageUrl ? (
                    <img 
                      src={event.imageUrl} 
                      alt={event.title} 
                      className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                  )}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-300" />
                  <div className="absolute bottom-4 left-4 flex flex-col gap-1">
                    <span className="bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider w-fit">{event.type}</span>
                    <span className="bg-black/60 text-[#d4b483] text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider w-fit">{event.price}</span>
                  </div>
                  <div className="absolute top-4 right-4 bg-background/80 backdrop-blur px-3 py-1 rounded text-center border border-white/10">
                    <span className="block text-sm font-bold text-white">{event.date.split(" ")[0]}</span>
                    <span className="block text-lg font-bold text-primary">{event.date.split(" ")[1]}</span>
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="text-xl font-display font-bold text-white mb-1 group-hover:text-primary transition-colors">{event.title}</h4>
                  <p className="text-primary/80 text-xs font-bold mb-2 uppercase tracking-widest">{event.location}</p>
                  {event.joiningTerritories && event.joiningTerritories.length > 0 && (
                    <div className="mb-4">
                      <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Joining Territories:</p>
                      <div className="flex flex-wrap gap-1">
                        {event.joiningTerritories.map(t => (
                          <span key={t} className="text-[9px] bg-white/5 px-1.5 py-0.5 rounded text-gray-400 border border-white/10">{t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  <Link href={`/register/${event.id}`}>
                    <Button className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10">Register Now</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why FCF Section */}
      <section className="py-24 bg-secondary relative overflow-hidden text-white" 
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${woodTexture})`
        }}>
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-16">
          <div className="md:w-1/2">
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">Why Men and Boys Need This</h2>
            <div className="space-y-6">
              {[
                "Brotherhood that pushes you upward",
                "Skills that build confidence",
                "Service that builds purpose",
                "Faith that stays real in the woods and in life"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Flame className="text-primary w-6 h-6 flex-shrink-0" />
                  <span className="text-xl font-serif text-gray-200">{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-10">
              <Link href="/trail">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold tracking-wider uppercase px-8 py-6 rounded-sm">
                  Join the Brotherhood
                </Button>
              </Link>
            </div>
          </div>
          <div className="md:w-1/2 relative">
             {/* Quote Card */}
             <div className="bg-white/5 backdrop-blur-md p-8 md:p-12 border border-white/10 rounded-lg relative">
               <span className="absolute top-4 left-6 text-6xl text-primary/30 font-serif">"</span>
               <p className="text-xl md:text-2xl font-serif italic leading-relaxed mb-6 text-gray-200 relative z-10">
                 FCF gave me brothers. My son changed when he had a place to grow alongside men who cared about him. It's more than camping; it's a lifeline.
               </p>
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold font-display">JD</div>
                 <div>
                   <div className="font-bold text-white">John Doe</div>
                   <div className="text-primary text-sm uppercase tracking-wider">Wilderness Frontiersman</div>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </section>

      {/* Get Connected / Form */}
      <section className="py-24 bg-background" id="join">
        <div className="container mx-auto px-6 max-w-2xl">
           <div className="text-center mb-12">
             <h2 className="text-primary font-bold tracking-widest uppercase text-sm mb-3">Start Your Journey</h2>
             <h3 className="text-4xl font-display font-bold text-white">Get Connected</h3>
           </div>

           {submitted ? (
             <div className="bg-card p-8 rounded-lg border border-primary/30 shadow-2xl text-center">
               <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
               <h4 className="text-2xl font-display font-bold text-white mb-2">Message Sent!</h4>
               <p className="text-gray-400">Thank you for reaching out. We'll be in touch soon.</p>
               <Button 
                 className="mt-6 bg-primary hover:bg-primary/90"
                 onClick={() => setSubmitted(false)}
               >
                 Send Another Message
               </Button>
             </div>
           ) : (
             <form className="space-y-6 bg-card p-8 rounded-lg border border-white/5 shadow-2xl" onSubmit={handleContactSubmit}>
               <div className="grid md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                   <label className="text-sm font-bold text-gray-400 uppercase tracking-wider">Name</label>
                   <input 
                     type="text" 
                     className="w-full bg-background border border-white/10 rounded p-3 text-white focus:border-primary focus:outline-none transition-colors" 
                     placeholder="Your Name"
                     value={contactForm.name}
                     onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                     data-testid="input-contact-name"
                   />
                 </div>
                 <div className="space-y-2">
                   <label className="text-sm font-bold text-gray-400 uppercase tracking-wider">Email</label>
                   <input 
                     type="email" 
                     className="w-full bg-background border border-white/10 rounded p-3 text-white focus:border-primary focus:outline-none transition-colors" 
                     placeholder="your@email.com"
                     value={contactForm.email}
                     onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                     data-testid="input-contact-email"
                   />
                 </div>
               </div>

               <div className="space-y-4">
                 <label className="text-sm font-bold text-gray-400 uppercase tracking-wider block mb-2">I am interested in:</label>
                 {[
                   "Joining FCF",
                   "Inquiring about Membership",
                   "Helping at an Event"
                 ].map((opt, i) => (
                   <label key={i} className="flex items-center gap-3 p-3 bg-background rounded border border-white/5 cursor-pointer hover:border-primary/50 transition-colors">
                     <input 
                       type="checkbox" 
                       className="w-5 h-5 accent-primary rounded"
                       checked={contactForm.interests.includes(opt)}
                       onChange={(e) => handleInterestChange(opt, e.target.checked)}
                       data-testid={`checkbox-interest-${i}`}
                     />
                     <span className="text-gray-200">{opt}</span>
                   </label>
                 ))}
               </div>

               <Button 
                 type="submit"
                 size="lg" 
                 className="w-full bg-primary hover:bg-primary/90 text-white font-bold tracking-wider uppercase py-6 rounded-sm mt-4"
                 disabled={contactMutation.isPending}
                 data-testid="button-send-message"
               >
                 {contactMutation.isPending ? (
                   <>
                     <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                     Sending...
                   </>
                 ) : (
                   "Send Message"
                 )}
               </Button>
             </form>
           )}
        </div>
      </section>
    </Layout>
  );
}
