import { CheckSquare, Flame, Users, CloudRain, MapPin, Music, Mic } from "lucide-react";

export function EventStandards() {
  const planningChecklist = [
    "Know expected attendance and plan seating for visibility and hearing",
    "Confirm location, time, and have a backup plan ready",
    "Prepare weather contingency options (indoor backup, rain gear, etc.)",
    "Scale resources to event size (simple vs. advanced complexity)",
    "Follow established planning guidelines for your region"
  ];

  const executionGuidelines = [
    { icon: MapPin, text: "Survey and prep the fire area ahead of time" },
    { icon: Flame, text: "Prepare fire pit; keep materials dry and ready" },
    { icon: Users, text: "Establish entry points with greeting team; direct seating for orderly flow" },
    { icon: Mic, text: "Make the opening ceremony memorable; capture attention early" },
    { icon: Flame, text: "Light the fire in an exciting or unusual way to set the tone" },
    { icon: Music, text: "Worship: 2 fast songs, 1 slow, 1 worship song (no more)" },
    { icon: Mic, text: "Prefer speakers familiar with Royal Rangers/FCF culture" }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-orange-900/20 to-stone-900/50 rounded-xl border border-orange-700/30 p-8" data-testid="section-event-standards">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-display font-bold text-white mb-2" data-testid="heading-event-standards">Event Standards</h2>
          <p className="text-stone-400 text-sm">Best practices to make every FCF event excellent</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <CheckSquare className="w-6 h-6 text-orange-400" />
              <h3 className="text-lg font-bold text-white">Council Fire Planning Checklist</h3>
            </div>
            <ul className="space-y-3">
              {planningChecklist.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-stone-300 text-sm">
                  <div className="w-5 h-5 bg-orange-900/50 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-orange-400 text-xs font-bold">{i + 1}</span>
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-4">
              <Flame className="w-6 h-6 text-orange-400" />
              <h3 className="text-lg font-bold text-white">Council Fire Execution</h3>
            </div>
            <ul className="space-y-3">
              {executionGuidelines.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-stone-300 text-sm">
                  <item.icon className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 p-4 bg-stone-800/50 rounded-lg border border-stone-700 text-center">
          <p className="text-stone-300 text-sm italic">
            "If FCF is only another campout, people disengage. When it challenges and inspires, people lean in."
          </p>
        </div>
      </div>
    </div>
  );
}
