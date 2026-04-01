import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Users, CheckCircle, GraduationCap, Heart, ChevronRight } from "lucide-react";

export function BuckskinOrientation() {
  const fiveSteps = [
    {
      step: 1,
      title: "Begin",
      items: [
        "Pray and find a mentor — Find a \"Paul\" to guide you",
        "As a Torchbearer: share your testimony and the gospel with others"
      ]
    },
    {
      step: 2,
      title: "Prepare",
      items: [
        "Learn Buckskin requirements",
        "Develop an FCF outfit of your own",
        "Choose a Frontier name and pray about a scripture reference",
        "Develop a totem and ID Staff",
        "Memorize the FCF Pledge and the meaning of the FCF symbol",
        "Memorize the Great Commandment Scripture, Matthew 28:19-20",
        "Read God's Armor Bearer Vol. 1 by Terry Nance",
        "Complete two mentoring meetings with your mentor"
      ]
    },
    {
      step: 3,
      title: "Train",
      items: [
        "Select a trade skill and present a sample of your work",
        "Sharpen your ability to throw a tomahawk",
        "Sharpen your ability to throw a knife",
        "Sharpen your ability to start a fire with flint and steel",
        "Participate in at least one Frontier Adventure"
      ]
    },
    {
      step: 4,
      title: "Test",
      items: [
        "Submit the Buckskin Challenge application",
        "Flint & Steel, Primitive Fire, Knife & Hawk Throwing",
        "Frontier Outfit, Trade Item, FCF Memorization",
        "Workbook Completion, Personal Totem, ID Necklace"
      ]
    },
    {
      step: 5,
      title: "Belong",
      items: [
        "Refine your skills and outfit with period-correct accessories",
        "Become an Armorbearer — Memorize Matthew 28:19-20",
        "Identify opportunities to advance in the Trappers Brigade",
        "Complete required Trappers Brigade service hours"
      ]
    }
  ];

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-br from-yellow-900/30 to-stone-900/50 rounded-xl border border-yellow-700/30 p-8" data-testid="section-buckskin-orientation">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 bg-yellow-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Users className="w-7 h-7 text-yellow-500" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-2" data-testid="heading-buckskin-orientation">
              Buckskin Advancement: The Next Step
            </h2>
            <p className="text-stone-400 leading-relaxed">
              As a Buckskin candidate, you're building on your Frontiersman foundation. 
              You've proven your commitment — now it's time to deepen your skills and 
              take on greater responsibility within the fellowship.
            </p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <Link href="/chapters">
            <Button className="bg-yellow-700 hover:bg-yellow-600 text-white" data-testid="button-find-buckskin-mentor">
              <Heart className="w-4 h-4 mr-2" />
              Find a Buckskin Mentor
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-stone-900/50 rounded-xl border border-stone-700 p-8" data-testid="section-buckskin-five-steps">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 bg-stone-800 rounded-xl flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-7 h-7 text-yellow-500" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-2" data-testid="heading-buckskin-five-steps">
              5 Steps to Buckskin
            </h2>
            <p className="text-stone-400 text-sm">
              This is a helper guide to set you up for success — it does not replace the official requirements.
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          {fiveSteps.map((item) => (
            <div key={item.step} className="flex items-start gap-4 p-4 bg-stone-800/50 rounded-lg border border-stone-700">
              <div className="w-10 h-10 bg-yellow-900/50 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-yellow-400 font-bold">{item.step}</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <ul className="space-y-1">
                  {item.items.map((bullet, i) => (
                    <li key={i} className="text-stone-400 text-sm flex items-start gap-2">
                      <CheckCircle className="w-3 h-3 text-yellow-500 mt-1 flex-shrink-0" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-yellow-900/20 rounded-lg border border-yellow-700/30">
          <p className="text-yellow-300 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>This overlay guide helps you succeed — always refer to your official workbook for requirements.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
