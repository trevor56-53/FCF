
import { Slot } from "@/data/chapterLeadershipDefaults";
import { User, NotebookPen, Quote, StickyNote } from "lucide-react";

interface LeadershipSlotCardProps {
  slot: Slot;
  isEditing: boolean;
  onChange: (id: string, field: keyof Slot, value: string) => void;
  onClick?: () => void;
}

export const LeadershipSlotCard = ({ slot, isEditing, onChange, onClick }: LeadershipSlotCardProps) => {
  return (
    <div 
      onClick={!isEditing && onClick ? onClick : undefined}
      className={`bg-card border border-white/10 rounded-lg p-6 transition-all shadow-lg h-full flex flex-col 
        ${!isEditing && onClick ? "cursor-pointer hover:border-primary/50 hover:scale-[1.02] hover:bg-white/5" : "hover:border-primary/30"}
      `}
    >
      <div className="mb-4 pb-2 border-b border-white/5">
        <h3 className="text-xl font-display font-bold text-primary tracking-wide">
          {slot.title}
        </h3>
      </div>

      <div className="space-y-4 flex-grow">
        {/* Name Field */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
            <User className="w-3 h-3" /> Name
          </label>
          {isEditing ? (
            <input
              type="text"
              value={slot.personName}
              onChange={(e) => onChange(slot.id, "personName", e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-primary/50 transition-colors font-serif"
              placeholder="Full Name"
            />
          ) : (
            <p className={`font-serif text-lg ${slot.personName ? "text-white" : "text-gray-600 italic"}`}>
              {slot.personName || "Vacant"}
            </p>
          )}
        </div>

        {/* Nickname Field */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
             <Quote className="w-3 h-3" /> FCF Name
          </label>
          {isEditing ? (
            <input
              type="text"
              value={slot.nickname}
              onChange={(e) => onChange(slot.id, "nickname", e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-primary/50 transition-colors font-serif"
              placeholder="Frontier Name"
            />
          ) : (
            <p className={`font-serif ${slot.nickname ? "text-amber-400" : "text-gray-600 italic"}`}>
              {slot.nickname ? `"${slot.nickname}"` : "—"}
            </p>
          )}
        </div>

        {/* Notes Field */}
        <div className="space-y-1 pt-2">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
            <StickyNote className="w-3 h-3" /> Notes
          </label>
          {isEditing ? (
            <textarea
              value={slot.notes}
              onChange={(e) => onChange(slot.id, "notes", e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-gray-300 focus:outline-none focus:border-primary/50 transition-colors text-sm min-h-[60px]"
              placeholder="Optional notes..."
            />
          ) : (
            <p className="text-sm text-gray-400 min-h-[1.25rem]">
              {slot.notes || ""}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
