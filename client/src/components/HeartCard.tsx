
import { motion } from "framer-motion";
import { HeartItem } from "../data/heartOfFCF";
import { ArrowRight } from "lucide-react";

interface HeartCardProps {
  item: HeartItem;
  onClick: () => void;
}

export const HeartCard = ({ item, onClick }: HeartCardProps) => {
  const Icon = item.icon;
  
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-card border border-white/10 rounded-xl p-6 shadow-lg hover:shadow-primary/20 hover:border-primary/30 transition-all cursor-pointer group flex flex-col h-full relative overflow-hidden"
      onClick={onClick}
    >
      {/* Background glow effect */}
      <div className="absolute -right-10 -top-10 w-32 h-32 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
      
      <div className="mb-4 p-3 bg-secondary/30 w-fit rounded-lg text-primary border border-primary/10 group-hover:border-primary/30 transition-colors">
        <Icon className="w-8 h-8" />
      </div>
      
      <h3 className="text-xl font-display font-bold text-white mb-2 group-hover:text-primary transition-colors">
        {item.title}
      </h3>
      
      <p className="text-gray-400 font-serif leading-relaxed mb-6 flex-grow">
        {item.short}
      </p>
      
      <div className="flex items-center text-primary text-sm font-bold uppercase tracking-wider mt-auto">
        <span>Learn More</span>
        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
      </div>
    </motion.div>
  );
};
