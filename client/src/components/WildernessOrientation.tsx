import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Users, CheckCircle, GraduationCap, Heart, ChevronRight } from "lucide-react";

export function WildernessOrientation() {
  const fiveSteps = [
    {
      step: 1,
      title: "Begin",
      items: [
        "Submit the Wilderness application to your FCF leadership",
        "Wear the given Wilderness pouch two months before the vigil",
        "Complete the Wilderness workbook"
      ]
    },
    {
      step: 2,
      title: "Prepare",
      items: [
        "Be an active FCF member for two years",
        "Assist in conducting an additional Frontier Adventure",
        "Assist a boy in completing FCF membership requirements",
        "Earn Adventure Silver / E2 Award (Boys) or Advanced OLAL (Adults)",
        "Learn Primitive Navigation",
        "Assemble a frontier outfit and create a trade item",
        "Gain knowledge in frontier cooking and shelters",
        "Learn about common American frontiersmen's outfits",
        "Prepare for a personal encounter"
      ]
    },
    {
      step: 3,
      title: "Train",
      items: [
        "Flint steel / fire starting",
        "Muzzle loading or primitive archery",
        "Scripture memorization and recitation",
        "Achieve Bourgeois Trapper Status — Trappers Brigade"
      ]
    },
    {
      step: 4,
      title: "Test",
      items: [
        "Sign up for Wilderness testing",
        "Complete the Wilderness vigil"
      ]
    },
    {
      step: 5,
      title: "Belong",
      items: [
        "Become the Warrior per the workbook",
        "Continue to mentor others",
        "Model \"to give and to serve\" with your personal testimony",
        "Master your wilderness skills"
      ]
    }
  ];

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-br from-red-900/30 to-stone-900/50 rounded-xl border border-red-700/30 p-8" data-testid="section-wilderness-orientation">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 bg-red-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Users className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-2" data-testid="heading-wilderness-orientation">
              Wilderness Advancement: The Final Step
            </h2>
            <p className="text-stone-400 leading-relaxed">
              As a Wilderness candidate, you're pursuing the highest level of FCF achievement. 
              This is about mastery, leadership, and a lifelong commitment to serving others 
              in the fellowship.
            </p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <Link href="/chapters">
            <Button className="bg-red-700 hover:bg-red-600 text-white" data-testid="button-find-wilderness-mentor">
              <Heart className="w-4 h-4 mr-2" />
              Find a Wilderness Mentor
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-stone-900/50 rounded-xl border border-stone-700 p-8" data-testid="section-wilderness-five-steps">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 bg-stone-800 rounded-xl flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-2" data-testid="heading-wilderness-five-steps">
              5 Steps to Wilderness
            </h2>
            <p className="text-stone-400 text-sm">
              This is a helper guide to set you up for success — it does not replace the official requirements.
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          {fiveSteps.map((item) => (
            <div key={item.step} className="flex items-start gap-4 p-4 bg-stone-800/50 rounded-lg border border-stone-700">
              <div className="w-10 h-10 bg-red-900/50 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-red-400 font-bold">{item.step}</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <ul className="space-y-1">
                  {item.items.map((bullet, i) => (
                    <li key={i} className="text-stone-400 text-sm flex items-start gap-2">
                      <CheckCircle className="w-3 h-3 text-red-400 mt-1 flex-shrink-0" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-red-900/20 rounded-lg border border-red-700/30">
          <p className="text-red-300 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>This overlay guide helps you succeed — always refer to your official workbook for requirements.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
