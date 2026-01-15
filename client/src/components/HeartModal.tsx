
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HeartItem } from "../data/heartOfFCF";
import { CheckCircle2 } from "lucide-react";

interface HeartModalProps {
  item: HeartItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const HeartModal = ({ item, isOpen, onClose }: HeartModalProps) => {
  if (!item) return null;
  
  const Icon = item.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-card border-white/10 text-white max-w-2xl w-full">
        <DialogHeader>
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 rounded-full bg-secondary/30 text-primary border border-primary/20">
              <Icon className="w-6 h-6" />
            </div>
            <DialogTitle className="text-2xl md:text-3xl font-display font-bold text-white">
              {item.expandedTitle}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-4">
            {item.expandedParagraphs.map((para, i) => (
              <p key={i} className="text-gray-300 font-serif leading-relaxed text-lg">
                {para}
              </p>
            ))}
          </div>

          <div className="bg-secondary/10 border border-secondary/20 rounded-xl p-6">
            <h4 className="text-sm font-bold uppercase tracking-widest text-primary mb-4">
              Key Principles
            </h4>
            <ul className="grid gap-3">
              {item.bullets.map((bullet, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-gray-300">{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
