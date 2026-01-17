import { useState } from "react";
import { Check, Lock, Circle, Shield, ChevronDown, ChevronUp, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface TrailLegendProps {
  showServiceGate?: boolean;
}

export function TrailLegend({ showServiceGate = false }: TrailLegendProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  const legendItems = [
    {
      icon: <Circle className="w-5 h-5 text-amber-400" />,
      markerClass: "bg-amber-600 border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.5)]",
      label: "Current Step",
      description: "This is the step you should work on next."
    },
    {
      icon: <Lock className="w-4 h-4 text-gray-400" />,
      markerClass: "bg-gray-700 border-gray-500 opacity-50",
      label: "Locked Step",
      description: "This step unlocks after you complete the required steps."
    },
    {
      icon: <Check className="w-5 h-5 text-white" />,
      markerClass: "bg-green-600 border-green-400 shadow-[0_0_10px_rgba(34,197,94,0.5)]",
      label: "Completed Step",
      description: "You finished this step."
    }
  ];

  if (showServiceGate) {
    legendItems.push({
      icon: <Shield className="w-4 h-4 text-red-400" />,
      markerClass: "bg-red-900/50 border-red-700",
      label: "Service Required",
      description: "Requires Trappers Brigade service status. Use the Service Tracker to unlock."
    });
  }

  return (
    <>
      <div className="hidden md:block absolute top-4 right-4 z-30">
        <motion.div
          className="bg-[#2a1e16]/90 backdrop-blur-sm border-2 border-[#5c4033] rounded-lg shadow-xl overflow-hidden"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full flex items-center justify-between px-4 py-2 bg-[#3a2718] hover:bg-[#4a3728] transition-colors"
            data-testid="legend-toggle-desktop"
          >
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-display font-bold text-amber-400">Trail Legend</span>
            </div>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            )}
          </button>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="p-3 space-y-3">
                  {legendItems.map((item, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${item.markerClass}`}>
                        {item.icon}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{item.label}</p>
                        <p className="text-xs text-gray-400 leading-tight">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40">
        <motion.div
          className="bg-[#2a1e16]/95 backdrop-blur-sm border-t-2 border-[#5c4033] shadow-[0_-4px_20px_rgba(0,0,0,0.5)]"
          initial={{ y: 100 }}
          animate={{ y: 0 }}
        >
          <button
            onClick={() => setIsMobileExpanded(!isMobileExpanded)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#3a2718]"
            data-testid="legend-toggle-mobile"
          >
            <Info className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-display font-bold text-amber-400">Trail Legend</span>
            {isMobileExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            )}
          </button>

          <AnimatePresence>
            {isMobileExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 grid grid-cols-2 gap-3">
                  {legendItems.map((item, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${item.markerClass}`}>
                        {item.label === "Current Step" ? <Circle className="w-3 h-3 text-amber-400" /> :
                         item.label === "Locked Step" ? <Lock className="w-3 h-3 text-gray-400" /> :
                         item.label === "Completed Step" ? <Check className="w-3 h-3 text-white" /> :
                         <Shield className="w-3 h-3 text-red-400" />}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">{item.label}</p>
                        <p className="text-[10px] text-gray-400 leading-tight">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
}
