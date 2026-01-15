import { useState } from "react";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, Lock } from "lucide-react";
import { motion } from "framer-motion";
import heroImage from "@assets/generated_images/dark_forest_campfire_scene_with_rugged_atmosphere.png";

export default function Trail() {
  const [activeTab, setActiveTab] = useState("boys");

  const steps = [
    {
      id: "frontiersman",
      title: "Frontiersman",
      color: "from-blue-600 to-blue-800",
      requirements: {
        boys: [
          "Be at least 11 years old and a graduate of the 5th grade",
          "Complete the Frontier Adventure event",
          "Explain the meaning of the 5 Logs of FCF",
          "Demonstrate the ability to light a fire with flint and steel",
          "Recite the FCF Pledge"
        ],
        leaders: [
          "Be at least 18 years old",
          "Complete the Ready or Safety Course",
          "Complete the Frontier Adventure event",
          "Explain the meaning of the 5 Logs of FCF",
          "Be an active leader in a chartered outpost"
        ]
      }
    },
    {
      id: "buckskin",
      title: "Buckskin",
      color: "from-amber-700 to-amber-900",
      requirements: {
        boys: [
          "Earn the FCF Trappers Brigade Company Trapper status",
          "Complete one Frontier Scope or Frontier Arrowhead merit",
          "Participate in a Chapter or District FCF Trace",
          "Make a primitive outfit",
          "Make a possible bag and horn"
        ],
        leaders: [
          "Assist in conducting a Frontier Adventure",
          "Sponsor a boy into FCF membership",
          "Complete the Buckskin Challenge",
          "Make a primitive outfit",
          "Trade a craft item"
        ]
      }
    },
    {
      id: "wilderness",
      title: "Wilderness",
      color: "from-emerald-700 to-emerald-900",
      requirements: {
        boys: [
          "Earn the FCF Trappers Brigade Bourgeois status",
          "Complete the Wilderness Vigil",
          "Demonstrate advanced woodsmanship skills",
          "Mentor a younger Frontiersman",
          "Serve in a leadership role within the chapter"
        ],
        leaders: [
          "Serve as a Chapter Staff member",
          "Complete the Wilderness Vigil",
          "Mentor two boys into Buckskin status",
          "Conduct a skill class at a Trace",
          "Demonstrate exceptional Christian character"
        ]
      }
    }
  ];

  return (
    <Layout>
       {/* Hero Mini */}
       <section className="relative h-[40vh] min-h-[300px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={heroImage} alt="Forest Trail" className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
        </div>
        <div className="relative z-10 text-center container mx-auto px-6">
          <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-4">Trail of the Grizzly</h1>
          <p className="text-xl text-primary font-serif italic">Your path to advancement and brotherhood</p>
        </div>
      </section>

      <section className="py-16 container mx-auto px-6">
        
        {/* User Type Toggle */}
        <div className="flex justify-center mb-16">
          <div className="bg-card border border-white/10 p-1 rounded-lg inline-flex">
            <button 
              onClick={() => setActiveTab("boys")}
              className={`px-8 py-3 rounded text-sm font-bold uppercase tracking-wider transition-all ${
                activeTab === "boys" ? "bg-primary text-white shadow-lg" : "text-gray-400 hover:text-white"
              }`}
            >
              For Boys
            </button>
            <button 
              onClick={() => setActiveTab("leaders")}
              className={`px-8 py-3 rounded text-sm font-bold uppercase tracking-wider transition-all ${
                activeTab === "leaders" ? "bg-primary text-white shadow-lg" : "text-gray-400 hover:text-white"
              }`}
            >
              For Leaders
            </button>
          </div>
        </div>

        {/* Timeline / Trail */}
        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-[20px] md:left-1/2 top-0 bottom-0 w-1 bg-white/10 -ml-0.5 md:transform md:-translate-x-1/2"></div>

          <div className="space-y-24">
            {steps.map((step, index) => (
              <motion.div 
                key={step.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={`relative flex flex-col md:flex-row gap-8 ${index % 2 === 0 ? "md:flex-row-reverse" : ""}`}
              >
                {/* Timeline Dot */}
                <div className="absolute left-[20px] md:left-1/2 top-0 w-10 h-10 rounded-full border-4 border-background bg-primary z-10 -ml-5 flex items-center justify-center shadow-[0_0_20px_rgba(234,88,12,0.5)]">
                  <span className="text-white font-bold text-lg">{index + 1}</span>
                </div>

                {/* Content Card */}
                <div className="ml-12 md:ml-0 md:w-1/2 md:px-12">
                   <div className="bg-card border border-white/10 rounded-lg overflow-hidden group hover:border-primary/50 transition-colors">
                     <div className={`h-2 bg-gradient-to-r ${step.color}`} />
                     <div className="p-8">
                       <h3 className="text-3xl font-display font-bold text-white mb-2">{step.title}</h3>
                       <div className="flex items-center gap-2 mb-6">
                         <span className="text-xs font-bold uppercase tracking-widest text-primary">Requirements for {activeTab}</span>
                         <div className="h-px bg-white/10 flex-grow"></div>
                       </div>
                       
                       <ul className="space-y-4">
                         {step.requirements[activeTab as keyof typeof step.requirements].map((req, i) => (
                           <li key={i} className="flex items-start gap-3">
                             <div className="mt-1 w-5 h-5 rounded-full border border-white/20 flex items-center justify-center text-primary/0 group-hover:text-primary transition-all">
                               <Check className="w-3 h-3" />
                             </div>
                             <span className="text-gray-300 font-serif leading-relaxed">{req}</span>
                           </li>
                         ))}
                       </ul>

                       <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center">
                         <span className="text-sm text-gray-500">
                           {activeTab === "boys" ? "Age/Grade verification required" : "Training verification required"}
                         </span>
                         {index > 0 && (
                           <Lock className="w-5 h-5 text-gray-600" />
                         )}
                       </div>
                     </div>
                   </div>
                </div>

                {/* Empty side for layout balance */}
                <div className="hidden md:block md:w-1/2"></div>
              </motion.div>
            ))}
          </div>

        </div>

        <div className="mt-24 text-center">
          <h3 className="text-2xl font-display font-bold text-white mb-6">Ready to advance?</h3>
          <div className="flex justify-center gap-4">
             <Button className="bg-white/10 hover:bg-white/20 text-white font-bold tracking-wider uppercase px-8 py-4">Download Checklist PDF</Button>
             <Button className="bg-primary hover:bg-primary/90 text-white font-bold tracking-wider uppercase px-8 py-4">Contact Advancement Coordinator</Button>
          </div>
        </div>

      </section>
    </Layout>
  );
}
