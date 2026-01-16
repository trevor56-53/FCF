
import Layout from "@/components/layout";
import { HeartOfFCFSection } from "@/components/HeartOfFCFSection";
import { useState } from "react";
import { motion } from "framer-motion";
import { Flame, Shield, Users, Axe, Compass, Award, Target, CheckCircle2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

export default function About() {
  const [activeLog, setActiveLog] = useState<number | null>(null);

  const logs = [
    { id: 1, title: "Courage", icon: <Flame className="w-6 h-6" />, desc: "Demonstrate Courage" },
    { id: 2, title: "Achievement", icon: <Award className="w-6 h-6" />, desc: "Pursue Achievement" },
    { id: 3, title: "Friendships", icon: <Users className="w-6 h-6" />, desc: "Develop Friendships" },
    { id: 4, title: "Leadership", icon: <Target className="w-6 h-6" />, desc: "Practice Leadership" },
    { id: 5, title: "Woodsmanship", icon: <Axe className="w-6 h-6" />, desc: "Display Woodsmanship" },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative py-24 bg-background">
        <div className="container mx-auto px-6 max-w-4xl text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white leading-tight">
              Frontiersmen Camping Fellowship is a <span className="text-primary">brotherhood</span>.
            </h1>
            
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

      {/* Heart of FCF Section */}
      <HeartOfFCFSection />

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
              The blazing campfire is the official symbol of FCF, demonstrated through the warmth of Christian love, the light of personal witness, and the usefulness of dedicated service. The FCF symbol includes five logs which represent the five elements that are essential to keeping alive the spirit of FCF. Every FCF member is encouraged to:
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
                    "I share with you the warmth and glow of this campfire..."
                  </p>
                  <AccordionContent>
                    <div className="text-lg text-gray-400 font-serif leading-relaxed space-y-4 pt-4 border-t border-white/5">
                      <p>
                        "I share with you the warmth and glow of this campfire. These crimson flames are a symbol of our fellowship and adventures in camping. I promise to share with you the warmth of Christian friendship and with others the light of my Christian testimony. I promise to keep alive the spirit of FCF in my personal life and to observe at all times the principles of Royal Rangers."
                      </p>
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
              <p className="text-2xl font-serif italic text-gray-400">"To Give and to Serve"</p>
            </div>

          </div>
        </div>
      </section>
    </Layout>
  );
}
