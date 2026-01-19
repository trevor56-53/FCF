import { Compass, Map, ExternalLink } from "lucide-react";

export function Theme2026() {
  return (
    <div className="bg-gradient-to-br from-blue-900/20 to-stone-900/50 rounded-xl border border-blue-700/30 p-6" data-testid="card-theme-2026">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-blue-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
          <Compass className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-display font-bold text-white" data-testid="heading-theme-2026">2026: Corps of Discovery</h3>
            <span className="text-xs bg-blue-900/50 text-blue-300 px-2 py-0.5 rounded-full border border-blue-700/50">Optional Theme</span>
          </div>
          <p className="text-stone-400 text-sm mb-4">
            Honor the spirit of Lewis & Clark by focusing events, classes, and competitions 
            on exploration and frontier skills this year.
          </p>
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1.5 text-xs bg-stone-800 px-3 py-1.5 rounded-full text-stone-300">
              <Map className="w-3 h-3" />
              Navigation challenges
            </div>
            <div className="flex items-center gap-1.5 text-xs bg-stone-800 px-3 py-1.5 rounded-full text-stone-300">
              <Compass className="w-3 h-3" />
              Exploration themes
            </div>
          </div>
          <p className="text-stone-500 text-xs mt-4 flex items-center gap-1">
            <ExternalLink className="w-3 h-3" />
            Contact Lewis & Clark National Historic Trail resources for ideas
          </p>
        </div>
      </div>
    </div>
  );
}
