import { useState } from "react";
import { Link } from "wouter";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { motion } from "framer-motion";
import { Flame, Shield, Users, Axe, Compass, ChevronRight, CheckCircle2, Tent, Target, Award } from "lucide-react";
import heroImage from "@assets/generated_images/dark_forest_campfire_scene_with_rugged_atmosphere.png";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

export default function Home() {
  const [activeLog, setActiveLog] = useState<number | null>(null);

  const logs = [
    { id: 1, title: "Courage", icon: <Flame className="w-6 h-6" />, desc: "The strength to face danger, difficulty, or pain without fear." },
    { id: 2, title: "Achievement", icon: <Award className="w-6 h-6" />, desc: "Accomplishing goals through effort, skill, and perseverance." },
    { id: 3, title: "Friendships", icon: <Users className="w-6 h-6" />, desc: "Building strong bonds of brotherhood that last a lifetime." },
    { id: 4, title: "Leadership", icon: <Target className="w-6 h-6" />, desc: "Guiding others by example and serving with humility." },
    { id: 5, title: "Woodsmanship", icon: <Axe className="w-6 h-6" />, desc: "Mastering the skills needed to survive and thrive in the wild." },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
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
              <Link href="/trail">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold tracking-wider uppercase px-8 py-6 text-lg rounded-sm shadow-[0_0_20px_rgba(234,88,12,0.3)] border border-white/20">
                  Start the Trail
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="bg-white/5 backdrop-blur-sm hover:bg-white/10 text-white border-white/30 font-bold tracking-wider uppercase px-8 py-6 text-lg rounded-sm">
                Find a Chapter
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Manifesto Section */}
      <section className="py-24 bg-card border-b border-white/5 relative">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1516939884455-1445c8652f83?q=80&w=2592&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        <div className="container mx-auto px-6 max-w-4xl text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white leading-tight">
              Frontiersmen Camping Fellowship is a <span className="text-primary">brotherhood</span>.
            </h2>
            
            <p className="text-xl md:text-2xl font-serif text-gray-300 leading-relaxed">
              It’s men and boys stepping away from comfort and choosing challenge. It’s learning real skills, carrying responsibility, and proving your character through action — not talk.
            </p>

            <div className="w-24 h-1 bg-primary mx-auto my-8"></div>

            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              FCF takes the spirit of the early American frontiersman and uses it to forge Christlike men today. You don’t just attend. You commit. You train. You serve.
            </p>

            <div className="grid md:grid-cols-2 gap-8 text-left bg-background/30 p-8 rounded-lg border border-white/10 mt-12">
              <div className="space-y-4">
                <h3 className="font-display font-bold text-white text-xl border-b border-primary/30 pb-2">This is where:</h3>
                <ul className="space-y-3">
                  {[
                    "Boys are tested and strengthened",
                    "Men lead from the front",
                    "Skills are earned, not handed out",
                    "Brotherhood is built around the fire, not a screen"
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Flame className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                      <span className="text-gray-300 font-serif">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col justify-center space-y-6">
                <p className="font-serif italic text-gray-200 text-lg border-l-2 border-primary pl-4">
                  "Advancement is a trail, not a title. Leadership is expected. Service is required."
                </p>
                <p className="text-gray-400 text-sm">
                  FCF exists to build men who stand firm, lead well, and give more than they take — for their families, their faith, and those who come after them.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Purpose Section - Campfire */}
      <section className="py-24 bg-background relative overflow-hidden" id="about">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-primary font-bold tracking-widest uppercase text-sm mb-3">The Heart of FCF</h2>
            <h3 className="text-4xl md:text-5xl font-display font-bold text-white">FCF at the Campfire</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Inspire Brotherhood", icon: <Users className="w-10 h-10" />, desc: "Forging bonds that sharpen men and boys together." },
              { title: "Promote Personal Development", icon: <Compass className="w-10 h-10" />, desc: "Growing through challenges that build character and grit." },
              { title: "Provide Valuable Service", icon: <Shield className="w-10 h-10" />, desc: "Giving back to our outposts, churches, and communities." }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="group relative p-8 rounded-lg bg-card border border-white/5 hover:border-primary/50 transition-all duration-300 hover:bg-white/5"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  {item.icon}
                </div>
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform duration-300 border border-primary/20">
                  {item.icon}
                </div>
                <h4 className="text-2xl font-display font-bold text-white mb-3">{item.title}</h4>
                <p className="text-gray-400 font-serif leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Symbol Section - The 5 Logs */}
      <section 
        className="py-24 relative flex items-center justify-center min-h-[800px] border-y border-white/5"
        style={{
          backgroundImage: `linear-gradient(rgba(24,24,24,0.9), rgba(24,24,24,0.9)), url(${woodTexture})`,
          backgroundSize: 'cover',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="container mx-auto px-6 relative z-10 flex flex-col items-center">
          <div className="text-center mb-16 max-w-2xl">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">The Blazing Campfire</h2>
            <p className="text-gray-400 font-serif text-lg">
              Just as a fire needs fuel to burn bright, FCF is built on five core principles. Click a log to reveal its meaning.
            </p>
          </div>

          <div className="relative w-full max-w-4xl h-[400px] flex items-center justify-center">
            {/* Center Flame */}
            <div className="absolute z-20 flex flex-col items-center animate-pulse">
              <div className="relative">
                <div className="absolute inset-0 bg-primary blur-[60px] opacity-40 rounded-full animate-pulse"></div>
                <Flame className="w-32 h-32 text-primary filter drop-shadow-[0_0_30px_rgba(234,88,12,0.8)]" />
              </div>
              <span className="mt-4 text-primary font-display font-bold tracking-widest text-lg uppercase">The Spirit</span>
            </div>

            {/* The 5 Logs interactive layout */}
            <div className="absolute inset-0 z-10">
              {logs.map((log, index) => {
                // Arrange in a semi-circle/pentagon
                const angle = (index * (360 / 5)) - 90; // Start from top
                const radius = 200; // Distance from center
                const x = Math.cos((angle * Math.PI) / 180) * radius;
                const y = Math.sin((angle * Math.PI) / 180) * radius;

                const isActive = activeLog === log.id;

                return (
                  <motion.div
                    key={log.id}
                    className={`absolute left-1/2 top-1/2 cursor-pointer transition-all duration-300 ${isActive ? 'z-50 scale-110' : 'z-10 hover:scale-105'}`}
                    style={{ 
                      marginLeft: x - 64, // Center offset (width/2)
                      marginTop: y - 30, // Center offset (height/2)
                    }}
                    onClick={() => setActiveLog(isActive ? null : log.id)}
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className={`
                      w-32 md:w-40 h-16 md:h-20 rounded-sm flex items-center justify-center gap-2 px-4 shadow-lg border-2 transition-all duration-300
                      ${isActive 
                        ? 'bg-primary border-primary text-white shadow-[0_0_30px_rgba(234,88,12,0.4)]' 
                        : 'bg-secondary border-secondary-foreground/20 text-secondary-foreground hover:bg-secondary/80 hover:border-primary/50'}
                    `}
                    // Simulate a log shape
                    style={{
                      clipPath: 'polygon(10% 0%, 90% 0%, 100% 50%, 90% 100%, 10% 100%, 0% 50%)'
                    }}
                    >
                      {log.icon}
                      <span className="font-display font-bold text-sm md:text-base">{log.title}</span>
                    </div>

                    {/* Popover description */}
                    {isActive && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute top-full mt-4 left-1/2 -translate-x-1/2 w-64 bg-background/95 backdrop-blur border border-primary/30 p-4 rounded text-center shadow-2xl z-50 pointer-events-none"
                      >
                        <h4 className="text-primary font-bold font-display mb-1">{log.title}</h4>
                        <p className="text-sm text-gray-300">{log.desc}</p>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
          
          <p className="mt-8 text-sm text-gray-500 italic">(Tap icons to explore)</p>
        </div>
      </section>

      {/* Pledge & Motto */}
      <section className="py-24 bg-card">
        <div className="container mx-auto px-6 max-w-3xl">
          <div className="grid gap-12 text-center">
            
            <div className="bg-background/50 p-8 md:p-12 rounded-lg border border-white/5 relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
               <h3 className="text-2xl font-display font-bold text-white mb-6">The FCF Pledge</h3>
               <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="pledge" className="border-none">
                  <p className="text-xl md:text-2xl font-serif text-gray-300 italic leading-relaxed mb-4">
                    "I share with you the warmth of this campfire..."
                  </p>
                  <AccordionContent>
                    <div className="text-lg text-gray-400 font-serif leading-relaxed space-y-4 pt-4 border-t border-white/5">
                      <p>
                        These logs represent the woodsmanship, courage, achievement, friendship, and leadership of our fellowship.
                      </p>
                      <p>
                        As a member of the Frontiersmen Camping Fellowship, I pledge to:
                      </p>
                      <ul className="list-disc pl-6 space-y-2 text-left mx-auto max-w-lg">
                        <li>Courageously meet the challenges of life</li>
                        <li>Diligently strive for personal achievement</li>
                        <li>Develop deep and lasting friendships</li>
                        <li>Provide leadership through service</li>
                        <li>Master the skills of the outdoors</li>
                      </ul>
                    </div>
                  </AccordionContent>
                  <AccordionTrigger className="justify-center text-primary font-bold uppercase tracking-widest hover:text-primary/80 hover:no-underline py-4">
                    Read Full Pledge
                  </AccordionTrigger>
                </AccordionItem>
              </Accordion>
            </div>

            <div>
              <h2 className="text-primary font-bold tracking-widest uppercase text-sm mb-4">Our Motto</h2>
              <h3 className="text-5xl md:text-7xl font-display font-bold text-white mb-2">Ad Dare Servire</h3>
              <p className="text-2xl font-serif italic text-gray-400">"To Give and To Serve"</p>
            </div>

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
            {[
              { title: "Frontier Adventure", date: "Oct 12-14", type: "Training", desc: "The entry point for all new members. Prove your skills." },
              { title: "Buckskin Challenge", date: "Nov 05-07", type: "Advancement", desc: "Take your woodsmanship to the next level." },
              { title: "Winter Trace", date: "Jan 15-17", type: "Gathering", desc: "Cold weather camping, trading, and black powder shoots." }
            ].map((event, i) => (
              <div key={i} className="group bg-card border border-white/5 rounded-lg overflow-hidden hover:border-primary/50 transition-all">
                <div className="h-48 bg-secondary/30 relative">
                  {/* Placeholder for event image */}
                  <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <span className="bg-primary text-white text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">{event.type}</span>
                  </div>
                  <div className="absolute top-4 right-4 bg-background/80 backdrop-blur px-3 py-1 rounded text-center border border-white/10">
                    <span className="block text-sm font-bold text-white">{event.date.split(" ")[0]}</span>
                    <span className="block text-lg font-bold text-primary">{event.date.split(" ")[1]}</span>
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="text-xl font-display font-bold text-white mb-2 group-hover:text-primary transition-colors">{event.title}</h4>
                  <p className="text-gray-400 text-sm mb-6">{event.desc}</p>
                  <Button className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10">Event Details</Button>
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
                  <CheckCircle2 className="text-primary w-6 h-6 flex-shrink-0" />
                  <span className="text-xl font-serif text-gray-200">{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-10">
              <Link href="/#join">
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

           <form className="space-y-6 bg-card p-8 rounded-lg border border-white/5 shadow-2xl">
             <div className="grid md:grid-cols-2 gap-6">
               <div className="space-y-2">
                 <label className="text-sm font-bold text-gray-400 uppercase tracking-wider">Name</label>
                 <input type="text" className="w-full bg-background border border-white/10 rounded p-3 text-white focus:border-primary focus:outline-none transition-colors" placeholder="Your Name" />
               </div>
               <div className="space-y-2">
                 <label className="text-sm font-bold text-gray-400 uppercase tracking-wider">Email</label>
                 <input type="email" className="w-full bg-background border border-white/10 rounded p-3 text-white focus:border-primary focus:outline-none transition-colors" placeholder="your@email.com" />
               </div>
             </div>

             <div className="space-y-4">
               <label className="text-sm font-bold text-gray-400 uppercase tracking-wider block mb-2">I am interested in:</label>
               {[
                 "Joining FCF",
                 "Starting a Chapter",
                 "Helping at an Event"
               ].map((opt, i) => (
                 <label key={i} className="flex items-center gap-3 p-3 bg-background rounded border border-white/5 cursor-pointer hover:border-primary/50 transition-colors">
                   <input type="checkbox" className="w-5 h-5 accent-primary rounded" />
                   <span className="text-gray-200">{opt}</span>
                 </label>
               ))}
             </div>

             <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-white font-bold tracking-wider uppercase py-6 rounded-sm mt-4">
               Send Message
             </Button>
           </form>
        </div>
      </section>
    </Layout>
  );
}
