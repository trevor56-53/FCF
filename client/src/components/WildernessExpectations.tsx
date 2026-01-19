import { Award, Users, Eye, Heart } from "lucide-react";

export function WildernessExpectations() {
  return (
    <div className="bg-gradient-to-br from-red-900/20 to-stone-900/50 rounded-xl border border-red-800/30 p-8" data-testid="section-wilderness-expectations">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-14 h-14 bg-red-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
          <Award className="w-7 h-7 text-red-400" />
        </div>
        <div>
          <h2 className="text-2xl font-display font-bold text-white mb-2" data-testid="heading-wilderness-expectations">
            Wilderness Responsibility: Don't Stagnate
          </h2>
          <p className="text-stone-400 leading-relaxed">
            As a Wilderness member, you've reached the highest level of FCF achievement. 
            But this is not an ending — it's a beginning of deeper responsibility.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mt-6">
        <div className="p-5 bg-stone-800/50 rounded-lg border border-stone-700">
          <Users className="w-6 h-6 text-red-400 mb-3" />
          <h3 className="text-lg font-bold text-white mb-2">Mentor Others</h3>
          <p className="text-stone-400 text-sm">
            Help Frontiersmen and Buckskin members rise through the trail. 
            Your experience is their greatest resource.
          </p>
        </div>

        <div className="p-5 bg-stone-800/50 rounded-lg border border-stone-700">
          <Eye className="w-6 h-6 text-red-400 mb-3" />
          <h3 className="text-lg font-bold text-white mb-2">Present Challenges</h3>
          <p className="text-stone-400 text-sm">
            Cast vision for new adventures and growth opportunities. 
            Keep the fellowship moving forward with purpose.
          </p>
        </div>

        <div className="p-5 bg-stone-800/50 rounded-lg border border-stone-700">
          <Heart className="w-6 h-6 text-red-400 mb-3" />
          <h3 className="text-lg font-bold text-white mb-2">Seek, Listen, Obey</h3>
          <p className="text-stone-400 text-sm">
            Continue growing in faith and service. 
            The frontier spirit means always learning and improving.
          </p>
        </div>
      </div>

      <div className="mt-6 p-4 bg-stone-800/30 rounded-lg border border-stone-700">
        <p className="text-stone-300 text-sm italic text-center">
          "A Wilderness member who stops growing stops leading. Stay engaged, stay active, stay invested in others."
        </p>
      </div>
    </div>
  );
}
