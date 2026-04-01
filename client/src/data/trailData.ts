export type StepLevel = "frontiersman" | "buckskin" | "wilderness";

export interface TrailStep {
  id: string;
  title: string;
  description: string;
  level: StepLevel;
  position: { top: number; left: number };
  requirements?: string;
  fee?: string;
}

export const DEFAULT_TRAIL_STEPS: TrailStep[] = [
  // FRONTIERSMAN (Bottom Right - Start)
  {
    id: "f1",
    title: "Qualify & Get Started",
    description: "Be at least 11 years old and a 5th grade graduate. Get the Frontiersman workbook and find a mentor (a \"Paul\") to walk alongside you.",
    level: "frontiersman",
    position: { top: 92, left: 75 }
  },
  {
    id: "f2",
    title: "Prepare: Workbook & Foundations",
    description: "Complete the Frontiersman workbook. Learn the FCF Symbol, FCF Pledge, and memorize Matthew 22:37-40 and John 13:35. Earn Camping and First Aid / CPR merits. Submit your application.",
    level: "frontiersman",
    position: { top: 88, left: 85 }
  },
  {
    id: "f3",
    title: "Train: Practice Skills",
    description: "Practice fire starting with flint & steel. Practice throwing and sticking your knife and hawk. Be evaluated informally by your mentor.",
    level: "frontiersman",
    position: { top: 85, left: 60 }
  },
  {
    id: "f4",
    title: "Test: Frontier Adventure",
    description: "Sign up for Frontiersman testing. Attend a Frontier Adventure event. Receive your Frontiersman membership.",
    level: "frontiersman",
    position: { top: 80, left: 72 }
  },
  {
    id: "f5",
    title: "Belong: Grow & Prepare",
    description: "Sharpen your skills. Begin gathering items for your Outfit. Become a Torchbearer (memorize Matthew 28:19-20). Start Trappers Brigade hours. Begin praying about your FCF Name.",
    level: "frontiersman",
    position: { top: 76, left: 55 }
  },

  // BUCKSKIN (Middle Left)
  {
    id: "b1",
    title: "Begin: Pray & Find a Mentor",
    description: "Pray and find a mentor (a \"Paul\"). As a Torchbearer: share your testimony and the gospel with others.",
    level: "buckskin",
    position: { top: 62, left: 35 }
  },
  {
    id: "b2",
    title: "Prepare: Identity & Knowledge",
    description: "Learn Buckskin requirements. Develop your FCF outfit, Frontier name, totem, and ID Staff. Memorize the FCF Pledge, Symbol, and Matthew 28:19-20. Read God's Armor Bearer Vol. 1. Complete two mentoring meetings.",
    level: "buckskin",
    position: { top: 58, left: 22 }
  },
  {
    id: "b3",
    title: "Train: Sharpen Skills",
    description: "Select a trade skill and present your work. Sharpen tomahawk throwing, knife throwing, and flint & steel fire starting. Participate in at least one Frontier Adventure.",
    level: "buckskin",
    position: { top: 52, left: 30 }
  },
  {
    id: "b4",
    title: "Test: Buckskin Challenge",
    description: "Submit the Buckskin Challenge application. Test in: Flint & Steel, Primitive Fire (Boiling Water), Knife Throwing, Hawk Throwing, Frontier Outfit, Trade Item, Memorization, Workbook, Totem, and ID Necklace.",
    level: "buckskin",
    position: { top: 48, left: 15 }
  },
  {
    id: "b5",
    title: "Belong: Refine & Serve",
    description: "Refine your skills and outfit with period-correct accessories. Become an Armorbearer (memorize Matthew 28:19-20). Identify opportunities to advance in the Trappers Brigade. Complete required Trappers Brigade service hours.",
    level: "buckskin",
    position: { top: 44, left: 25 }
  },

  // WILDERNESS (Top Right - Summit)
  {
    id: "w1",
    title: "Begin: Apply & Prepare",
    description: "Submit the Wilderness application to your FCF leadership. Wear the given Wilderness pouch two months before the vigil. Complete the Wilderness workbook.",
    level: "wilderness",
    position: { top: 35, left: 60 }
  },
  {
    id: "w2",
    title: "Prepare: Deepen Experience",
    description: "Be active for two years. Assist in a Frontier Adventure. Help a boy complete FCF membership. Earn Adventure Silver/E2 Award (Boys) or Advanced OLAL (Adults). Learn primitive navigation, cooking, shelters, and frontier outfits. Prepare for a personal encounter.",
    level: "wilderness",
    position: { top: 30, left: 78 }
  },
  {
    id: "w3",
    title: "Train: Master Advanced Skills",
    description: "Flint steel / fire starting. Muzzle loading or primitive archery. Scripture memorization and recitation. Achieve Bourgeois Trapper Status in the Trappers Brigade.",
    level: "wilderness",
    position: { top: 24, left: 65 }
  },
  {
    id: "w4",
    title: "Test: Wilderness Vigil",
    description: "Sign up for Wilderness testing. Complete the Wilderness vigil.",
    level: "wilderness",
    position: { top: 18, left: 78 }
  },
  {
    id: "w5",
    title: "Belong: Live the Commitment",
    description: "Become the Warrior per the workbook. Continue to mentor others. Model \"to give and to serve\" with your personal testimony. Master your wilderness skills.",
    level: "wilderness",
    position: { top: 10, left: 85 }
  }
];
