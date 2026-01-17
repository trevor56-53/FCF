import { useState } from "react";
import { HelpCircle } from "lucide-react";

const FCF_DEFINITIONS: Record<string, string> = {
  trace: "An FCF camp or event",
  rendezvous: "A larger regional gathering",
  outpost: "Your local Royal Rangers group",
  territory: "Your regional FCF area",
  frontiersman: "First advancement level in FCF",
  buckskin: "Second advancement level in FCF",
  wilderness: "Third and highest advancement level",
  chapter: "A local FCF group within a territory",
};

interface FCFTooltipProps {
  term: string;
  children?: React.ReactNode;
  inline?: boolean;
}

export default function FCFTooltip({ term, children, inline = false }: FCFTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const definition = FCF_DEFINITIONS[term.toLowerCase()];

  if (!definition) {
    return <>{children || term}</>;
  }

  if (inline) {
    return (
      <span className="inline">
        {children || term}
        <span className="text-stone-400 text-sm ml-1">({definition})</span>
      </span>
    );
  }

  return (
    <span className="relative inline-flex items-center gap-1">
      {children || term}
      <button
        type="button"
        className="inline-flex items-center justify-center w-4 h-4 text-amber-500 hover:text-amber-400 transition-colors"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`What is ${term}?`}
        data-testid={`tooltip-${term.toLowerCase()}`}
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>
      {isOpen && (
        <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 z-50 bg-stone-900 text-stone-200 text-xs px-3 py-2 rounded shadow-lg border border-stone-700 whitespace-nowrap">
          {definition}
        </span>
      )}
    </span>
  );
}

export function FCFTermInline({ term }: { term: string }) {
  const definition = FCF_DEFINITIONS[term.toLowerCase()];
  if (!definition) return <span>{term}</span>;
  return (
    <span>
      {term} <span className="text-stone-400">({definition})</span>
    </span>
  );
}

export { FCF_DEFINITIONS };
