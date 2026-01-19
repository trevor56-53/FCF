import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { CheckCircle2, Users, Shield, Map, Compass, BookOpen, Flame, GraduationCap, AlertTriangle, Heart, Eye, Brain, HandHeart } from "lucide-react";

export default function WhatIsFCF() {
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
        { label: "Boys", text: "adventure, skill-building, faith, brotherhood" },
        { label: "Parents", text: "structured, supervised, values-driven growth" },
        { label: "Leaders", text: "clear tools to mentor boys through milestones" }
      ]
    },
    {
      title: "What Boys Actually Do",
      icon: <Compass className="w-8 h-8 text-primary" />,
      list: [
        "Campouts & Frontier Skills",
        "Fire-building & Navigation",
        "Service Hours & Teamwork",
        "Devotionals & Faith Building",
        "Events like Traces & Rendezvous"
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
    <Layout>
      <div className="bg-background pt-20">
        <section className="py-20 container mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6">What is FCF?</h1>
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
                  {i < trailSteps.length - 1 && (
                    <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2">
                      <ChevronRight className="w-6 h-6 text-white/20" />
                    </div>
                  )}
                </div>
              ))}
            </div>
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

            <div className="bg-card/50 p-6 rounded-lg border border-white/5">
              <h3 className="text-lg font-display font-bold text-white mb-4 text-center">Readiness Check</h3>
              <div className="grid md:grid-cols-4 gap-4">
                {[
                  { icon: HandHeart, label: "Physical", desc: "Ready for outdoor activities" },
                  { icon: Brain, label: "Mental", desc: "Willing to learn and study" },
                  { icon: Users, label: "Social", desc: "Open to teamwork and brotherhood" },
                  { icon: Heart, label: "Spiritual", desc: "Growing in faith" }
                ].map((item, i) => (
                  <div key={i} className="text-center p-4">
                    <item.icon className="w-8 h-8 text-primary mx-auto mb-2" />
                    <h4 className="font-bold text-white text-sm">{item.label}</h4>
                    <p className="text-gray-500 text-xs">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-amber-900/20 to-transparent p-8 rounded-xl border border-amber-700/20">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-14 h-14 bg-amber-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Eye className="w-7 h-7 text-amber-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-display font-bold text-white mb-2">Alertness: The Frontiersman Mindset</h2>
                  <p className="text-gray-400 font-serif">
                    On the frontier, alertness could mean the difference between success and failure. 
                    FCF develops the same awareness in modern life.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div className="bg-card/30 p-4 rounded-lg border border-white/5 text-center">
                  <h4 className="font-bold text-primary text-sm mb-1">Physically Alert</h4>
                  <p className="text-gray-500 text-xs">Aware of your surroundings and ready to act</p>
                </div>
                <div className="bg-card/30 p-4 rounded-lg border border-white/5 text-center">
                  <h4 className="font-bold text-primary text-sm mb-1">Mentally Alert</h4>
                  <p className="text-gray-500 text-xs">Sharp thinking and quick problem-solving</p>
                </div>
                <div className="bg-card/30 p-4 rounded-lg border border-white/5 text-center">
                  <h4 className="font-bold text-primary text-sm mb-1">Socially Alert</h4>
                  <p className="text-gray-500 text-xs">Attentive to others' needs and feelings</p>
                </div>
              </div>

              <div className="bg-card/20 p-4 rounded-lg border border-white/5">
                <p className="text-gray-400 text-sm italic text-center">
                  <span className="text-primary font-bold">"Look carefully then how you walk, not as unwise but as wise"</span>
                  <span className="text-gray-500"> — Ephesians 5:15</span>
                </p>
                <p className="text-gray-400 text-sm italic text-center mt-2">
                  <span className="text-primary font-bold">"Incline your ear, and come to me; hear, that your soul may live"</span>
                  <span className="text-gray-500"> — Isaiah 55:3</span>
                </p>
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
                  Explore the Trail (Preview)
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
      </div>
    </Layout>
  );
}

const ChevronRight = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m9 18 6-6-6-6"/></svg>
);
