import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Users, CheckCircle, BookOpen, GraduationCap, Heart, ChevronRight } from "lucide-react";

export function FrontiersmanOrientation() {
  const fiveSteps = [
    {
      step: 1,
      title: "Begin",
      items: ["Get the workbook", "See if you qualify", "Ask for help / get a mentor"]
    },
    {
      step: 2,
      title: "Prepare",
      items: ["Complete the workbook", "Learn expectations", "Practice before testing"]
    },
    {
      step: 3,
      title: "Train",
      items: ["Learn and practice required skills", "Be evaluated informally"]
    },
    {
      step: 4,
      title: "Test",
      items: ["Sign up", "Take the official test"]
    },
    {
      step: 5,
      title: "Belong",
      items: ["Become a recognized member", "Take responsibility for others"]
    }
  ];

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-br from-amber-900/30 to-stone-900/50 rounded-xl border border-amber-700/30 p-8" data-testid="section-frontiersman-orientation">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 bg-amber-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Users className="w-7 h-7 text-amber-500" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-2" data-testid="heading-orientation">
              Frontiersman Orientation: You're Not Alone
            </h2>
            <p className="text-stone-400 leading-relaxed">
              As a Frontiersman, you're at the beginning of an exciting journey. You're a learner, 
              and that's exactly where you should be. FCF has a strong culture of mentorship — 
              experienced members who will walk alongside you, answer your questions, and help you 
              succeed. You don't have to figure this out alone.
            </p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <Link href="/chapters">
            <Button className="bg-amber-700 hover:bg-amber-600 text-white" data-testid="button-find-mentor">
              <Heart className="w-4 h-4 mr-2" />
              Find a Mentor Through Your Chapter
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-stone-900/50 rounded-xl border border-stone-700 p-8" data-testid="section-five-steps">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 bg-stone-800 rounded-xl flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-7 h-7 text-amber-500" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-2" data-testid="heading-five-steps">
              5 Steps to Success
            </h2>
            <p className="text-stone-400 text-sm">
              This is a helper guide to set you up for success — it does not replace the official requirements.
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          {fiveSteps.map((item) => (
            <div key={item.step} className="flex items-start gap-4 p-4 bg-stone-800/50 rounded-lg border border-stone-700">
              <div className="w-10 h-10 bg-amber-900/50 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-amber-400 font-bold">{item.step}</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <ul className="space-y-1">
                  {item.items.map((bullet, i) => (
                    <li key={i} className="text-stone-400 text-sm flex items-start gap-2">
                      <CheckCircle className="w-3 h-3 text-amber-500 mt-1 flex-shrink-0" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-amber-900/20 rounded-lg border border-amber-700/30">
          <p className="text-amber-300 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>This overlay guide helps you succeed — always refer to your official workbook for requirements.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
