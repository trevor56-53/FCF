import AppLayout from "@/components/AppLayout";
import { HeartOfFCFSection } from "@/components/HeartOfFCFSection";
import { useState } from "react";
import { motion } from "framer-motion";
import { Flame, Shield, Users, Axe, Compass, Award, Target, CheckCircle2, AlertTriangle, Heart, Eye, Brain, HandHeart, BookOpen, Map } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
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

  const sections = [
    {
      title: "What FCF Stands For",
      icon: <Shield className="w-8 h-8 text-primary" />,
      content: "FCF stands for Frontiersmen Camping Fellowship — the adventure and camping fellowship inside Royal Rangers."
    },
    {
      title: "Who It's For",
      icon: <Users className="w-8 h-8 text-primary" />,
      bullets: [
        { label: "BOYS", text: "Adventure, skill-building, faith, and brotherhood" },
        { label: "LEADERS", text: "Clear tools to mentor boys through milestones" }
      ]
    },
    {
      title: "What Boys Actually Do",
      icon: <Compass className="w-8 h-8 text-primary" />,
      list: [
        "Campouts and frontier skills",
        "Fire-building and navigation",
        "Service hours and teamwork",
        "Devotionals and faith building",
        "Events like Traces and Rendezvous"
      ]
    }
  ];

  const pillars = [
    {
      title: "Faith",
      text: "FCF provides a unique environment where faith becomes tangible through outdoor experiences and shared devotionals."
    },
    {
      title: "Outdoors",
      text: "We embrace the rugged spirit of the frontier, teaching traditional skills that build character and self-reliance."
    },
    {
      title: "Leadership",
      text: "Boys develop leadership through service and mentoring, learning what it means to lead with integrity."
    }
  ];

  const trailSteps = [
    { name: "Frontiersman", desc: "The first step of the journey, where the adventure begins." },
    { name: "Buckskin", desc: "Demonstrating growth in skills and service to the fellowship." },
    { name: "Wilderness", desc: "The highest level of achievement, representing mastery and leadership." }
  ];

  return (
    <AppLayout>
      <section className="py-20 container mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6">About FCF</h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto font-serif">
            A special program of Royal Rangers that develops men and boys through frontier skills, Christian brotherhood, and meaningful service.
          </p>
        </motion.div>
      </section>

      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-12">
            {sections.map((section, i) => (
              <div key={i} className="bg-card p-8 rounded-lg border border-white/5 h-full">
                <div className="mb-6">{section.icon}</div>
                <h2 className="text-2xl font-display font-bold text-white mb-4">{section.title}</h2>
                {section.content && <p className="text-gray-400 font-serif leading-relaxed">{section.content}</p>}
                {section.bullets && (
                  <ul className="space-y-4">
                    {section.bullets.map((b, j) => (
                      <li key={j} className="flex flex-col">
                        <span className="text-primary font-bold uppercase text-xs tracking-widest">{b.label}</span>
                        <span className="text-gray-400 font-serif">{b.text}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.list && (
                  <ul className="space-y-2">
                    {section.list.map((item, j) => (
                      <li key={j} className="flex items-center gap-2 text-gray-400 font-serif">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 container mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-12">
          {pillars.map((pillar, i) => (
            <div key={i} className="text-center">
              <h3 className="text-xl font-display font-bold text-primary mb-4 uppercase tracking-widest">{pillar.title}</h3>
              <p className="text-gray-400 font-serif leading-relaxed">{pillar.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative py-24 bg-background border-y border-white/5">
        <div className="container mx-auto px-6 max-w-4xl text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white leading-tight">
              FCF is a <span className="text-primary">brotherhood</span>.
            </h2>
            
            <p className="text-xl md:text-2xl font-serif text-gray-300 leading-relaxed">
              It's men and boys stepping away from comfort and choosing challenge. It's learning real skills, carrying responsibility, and proving your character through action — not talk.
            </p>

            <div className="w-24 h-1 bg-primary mx-auto my-8"></div>

            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              FCF takes the spirit of the early American frontiersman and uses it to forge Christlike men today. You don't just attend. You commit. You train. You serve.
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

      <HeartOfFCFSection />

      <section className="py-20 bg-card/50 border-y border-white/5">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-display font-bold text-white mb-12">The Trail of the Grizzly</h2>
          <div className="flex flex-col md:flex-row justify-center items-center gap-8 max-w-4xl mx-auto">
            {trailSteps.map((step, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4 border border-primary/30">
                  <span className="text-primary font-bold">{i + 1}</span>
                </div>
                <h4 className="text-xl font-display font-bold text-white mb-2">{step.name}</h4>
                <p className="text-sm text-gray-400 font-serif">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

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
            <div className="absolute z-20 flex flex-col items-center animate-pulse">
              <div className="relative">
                <div className="absolute inset-0 bg-primary blur-[60px] opacity-40 rounded-full animate-pulse"></div>
                <Flame className="w-32 h-32 text-primary filter drop-shadow-[0_0_30px_rgba(234,88,12,0.8)]" />
              </div>
              <span className="mt-4 text-primary font-display font-bold tracking-widest text-lg uppercase">The Spirit</span>
            </div>

            <div className="absolute inset-0 z-10">
              {logs.map((log, index) => {
                const angle = (index * (360 / 5)) - 90;
                const radius = 200;
                const x = Math.cos((angle * Math.PI) / 180) * radius;
                const y = Math.sin((angle * Math.PI) / 180) * radius;
                const isActive = activeLog === log.id;

                return (
                  <motion.div
                    key={log.id}
                    className={`absolute left-1/2 top-1/2 cursor-pointer transition-all duration-300 ${isActive ? 'z-50 scale-110' : 'z-10 hover:scale-105'}`}
                    style={{ 
                      marginLeft: x - 64,
                      marginTop: y - 30,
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
                    style={{
                      clipPath: 'polygon(10% 0%, 90% 0%, 100% 50%, 90% 100%, 10% 100%, 0% 50%)'
                    }}
                    >
                      {log.icon}
                      <span className="font-display font-bold text-sm md:text-base">{log.title}</span>
                    </div>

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

      <section className="py-20 bg-secondary/20">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-white mb-4">Is FCF Right for You?</h2>
            <p className="text-gray-400 font-serif">An honest look at what FCF requires and who it's for</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div className="bg-card p-6 rounded-lg border border-white/5">
              <div className="flex items-center gap-3 mb-4">
                <Heart className="w-6 h-6 text-green-500" />
                <h3 className="text-lg font-display font-bold text-white">FCF May Be Right for You If...</h3>
              </div>
              <ul className="space-y-3 text-gray-400 font-serif text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  You have interest in outdoor skills and adventure
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  You're willing to put in effort to learn and grow
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  You value brotherhood and serving others
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  Even a small spark of interest can grow with mentorship
                </li>
              </ul>
            </div>

            <div className="bg-card p-6 rounded-lg border border-white/5">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-amber-500" />
                <h3 className="text-lg font-display font-bold text-white">Consider Carefully If...</h3>
              </div>
              <ul className="space-y-3 text-gray-400 font-serif text-sm">
                <li className="flex items-start gap-2">
                  <span className="w-4 h-4 text-amber-500 mt-1 flex-shrink-0">•</span>
                  Outdoor activities don't interest you at all
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-4 h-4 text-amber-500 mt-1 flex-shrink-0">•</span>
                  You're joining only because someone else wants you to
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-4 h-4 text-amber-500 mt-1 flex-shrink-0">•</span>
                  The commitment seems like more than you want to give
                </li>
              </ul>
              <p className="text-gray-500 text-xs mt-4 italic">
                FCF isn't for everyone, and that's okay. It's better to wait until you're ready than to start frustrated.
              </p>
            </div>
          </div>
        </div>
      </section>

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

      <section className="py-24 container mx-auto px-6 text-center">
        <div className="bg-gradient-to-br from-primary/20 to-transparent p-12 rounded-2xl border border-primary/20 max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-8">Ready to Start Your Adventure?</h2>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <Link href="/trail">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase px-8 py-6 rounded-sm w-full md:w-auto">
                Explore the Trail
              </Button>
            </Link>
            <Link href="/chapters">
              <Button variant="outline" size="lg" className="border-white/20 text-white hover:bg-white/5 font-bold tracking-widest uppercase px-8 py-6 rounded-sm w-full md:w-auto">
                Find a Chapter
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="ghost" size="lg" className="text-gray-400 hover:text-white font-bold tracking-widest uppercase px-8 py-6 rounded-sm w-full md:w-auto">
                Join / Login
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
