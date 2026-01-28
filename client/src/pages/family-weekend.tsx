import AppLayout from "@/components/AppLayout";
import { EventStandards } from "@/components/EventStandards";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Calendar, 
  Camera, 
  Gift, 
  Utensils, 
  CheckSquare,
  Clock,
  ChevronRight,
  Heart,
  Award,
  BookOpen
} from "lucide-react";

export default function FamilyWeekendPage() {
  const coordinationTeam = [
    "District Coordinator",
    "Women's Ministry Leader",
    "Girls Ministry Leader"
  ];

  const scheduleBlocks = [
    { time: "Friday Evening", activity: "Arrival, setup, welcome gathering" },
    { time: "Saturday Morning", activity: "Separate activities (boys/girls), skill sessions" },
    { time: "Saturday Afternoon", activity: "Combined family activities, competitions" },
    { time: "Saturday Evening", activity: "Service #1 — Call out new members & Buckskin candidates" },
    { time: "Sunday Morning", activity: "Service #2 — Introduce new members, Wilderness call-outs" },
    { time: "Sunday Afternoon", activity: "Pitch-in dinner, closing, departure" }
  ];

  const rolesNeeded = [
    "Greeters / Registration",
    "Worship Team",
    "Speaker / Devotions",
    "Testing Team (for candidates)",
    "Photo Team",
    "Food Lead / Kitchen Crew",
    "Activities Coordinators",
    "Setup / Teardown Crew"
  ];

  const suppliesChecklist = [
    "Registration materials",
    "Name tags / lanyards",
    "Testing materials and workbooks",
    "Award materials (pouches, certificates)",
    "Sound equipment",
    "Camera / photography equipment",
    "Food supplies and serving items",
    "Prize items",
    "Decorations / theme materials"
  ];

  return (
    <AppLayout>
      <div className="min-h-screen bg-gradient-to-b from-stone-950 to-stone-900">
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-6 max-w-5xl">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-pink-900/30 px-4 py-2 rounded-full border border-pink-700/50 mb-4">
                <Heart className="w-4 h-4 text-pink-400" />
                <span className="text-pink-300 text-sm font-bold uppercase tracking-wider">Event Template</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4" data-testid="heading-family-weekend">
                FCF Family Weekend
              </h1>
              <p className="text-stone-400 max-w-2xl mx-auto">
                A template for planning family-friendly FCF events that bring together the whole community
                for fellowship, advancement, and celebration.
              </p>
            </div>

            <div className="bg-stone-900/50 rounded-xl border border-stone-700 p-8 mb-8">
              <h2 className="text-xl font-display font-bold text-white mb-4 flex items-center gap-3">
                <Users className="w-5 h-5 text-amber-500" />
                Coordination Team
              </h2>
              <p className="text-stone-400 text-sm mb-4">
                Work together with these ministries to plan an inclusive event:
              </p>
              <div className="flex flex-wrap gap-3">
                {coordinationTeam.map((role, i) => (
                  <div key={i} className="bg-stone-800 px-4 py-2 rounded-lg border border-stone-700 text-stone-300">
                    {role}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-stone-900/50 rounded-xl border border-stone-700 p-8 mb-8">
              <h2 className="text-xl font-display font-bold text-white mb-4 flex items-center gap-3">
                <Calendar className="w-5 h-5 text-amber-500" />
                Schedule Blocks
              </h2>
              <div className="space-y-3">
                {scheduleBlocks.map((block, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-stone-800/50 rounded-lg border border-stone-700">
                    <Clock className="w-4 h-4 text-amber-500 flex-shrink-0" />
                    <div className="flex-1">
                      <span className="font-bold text-white">{block.time}</span>
                      <span className="text-stone-500 mx-2">—</span>
                      <span className="text-stone-300">{block.activity}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="bg-stone-900/50 rounded-xl border border-stone-700 p-6">
                <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  Service #1 Highlights
                </h3>
                <ul className="space-y-2 text-stone-300 text-sm">
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    Call out new Frontiersman members
                  </li>
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    Announce Buckskin candidates
                  </li>
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    Take candidates to testing area
                  </li>
                </ul>
              </div>

              <div className="bg-stone-900/50 rounded-xl border border-stone-700 p-6">
                <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-500" />
                  Service #2 Highlights
                </h3>
                <ul className="space-y-2 text-stone-300 text-sm">
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    Introduce new members to the fellowship
                  </li>
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    Call out Wilderness candidates
                  </li>
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    Present wilderness pouch (if local practice)
                  </li>
                </ul>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="bg-stone-900/50 rounded-xl border border-stone-700 p-6">
                <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-500" />
                  Roles Needed
                </h3>
                <ul className="space-y-2">
                  {rolesNeeded.map((role, i) => (
                    <li key={i} className="flex items-center gap-2 text-stone-300 text-sm">
                      <CheckSquare className="w-4 h-4 text-stone-500" />
                      {role}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-stone-900/50 rounded-xl border border-stone-700 p-6">
                <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-amber-500" />
                  Supplies Checklist
                </h3>
                <ul className="space-y-2">
                  {suppliesChecklist.map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-stone-300 text-sm">
                      <CheckSquare className="w-4 h-4 text-stone-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="bg-gradient-to-br from-amber-900/20 to-stone-900/50 rounded-xl border border-amber-700/30 p-6">
                <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
                  <Gift className="w-5 h-5 text-amber-500" />
                  Prize Plan
                </h3>
                <p className="text-stone-400 text-sm mb-3">
                  Plan meaningful prizes for competitions and recognition:
                </p>
                <ul className="space-y-2 text-stone-300 text-sm">
                  <li>• Competition winners</li>
                  <li>• Skill challenge awards</li>
                  <li>• Service recognition</li>
                  <li>• Family participation awards</li>
                </ul>
              </div>

              <div className="bg-gradient-to-br from-blue-900/20 to-stone-900/50 rounded-xl border border-blue-700/30 p-6">
                <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-blue-400" />
                  Photo Plan
                </h3>
                <p className="text-stone-400 text-sm mb-3">
                  Capture memories throughout the event:
                </p>
                <ul className="space-y-2 text-stone-300 text-sm">
                  <li>• Arrival and registration</li>
                  <li>• Activities and competitions</li>
                  <li>• Call-outs and recognitions</li>
                  <li>• Group and family photos</li>
                </ul>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-900/20 to-stone-900/50 rounded-xl border border-green-700/30 p-6 mb-8">
              <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
                <Utensils className="w-5 h-5 text-green-400" />
                Pitch-In Dinner Closing
              </h3>
              <p className="text-stone-400 text-sm">
                End the weekend with a family-style pitch-in dinner. Have families bring dishes to share,
                and use this time for informal fellowship, final announcements, and sending everyone off
                with full hearts and full stomachs.
              </p>
            </div>

            <EventStandards />
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
