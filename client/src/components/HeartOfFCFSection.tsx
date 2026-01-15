
import { useState } from "react";
import { heartItems, HeartItem } from "../data/heartOfFCF";
import { HeartCard } from "./HeartCard";
import { HeartModal } from "./HeartModal";
import { motion } from "framer-motion";

export const HeartOfFCFSection = () => {
  const [selectedItem, setSelectedItem] = useState<HeartItem | null>(null);

  return (
    <section className="py-20 md:py-28 relative">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent pointer-events-none" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-primary font-bold uppercase tracking-[0.2em] text-sm md:text-base mb-2 block">
              FCF at the Campfire
            </span>
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">
              The Heart of FCF
            </h2>
            <p className="text-gray-400 text-lg md:text-xl font-serif max-w-2xl mx-auto">
              Everything in Frontiersmen Camping Fellowship begins and ends at the campfire — warmth, light, and purpose for the trail.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
          {heartItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              <HeartCard 
                item={item} 
                onClick={() => setSelectedItem(item)} 
              />
            </motion.div>
          ))}
        </div>
      </div>

      <HeartModal 
        item={selectedItem} 
        isOpen={!!selectedItem} 
        onClose={() => setSelectedItem(null)} 
      />
    </section>
  );
};
