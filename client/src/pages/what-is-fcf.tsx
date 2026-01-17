import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { CheckCircle2, Users, Shield, Map, Compass, BookOpen, Flame, GraduationCap } from "lucide-react";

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
