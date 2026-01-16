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
    title: "Age and Group Requirement",
    description: "Be at least 11 years old and in the Adventure Ranger age group. Get permission from your Outpost Commander to begin.",
    level: "frontiersman",
    position: { top: 92, left: 75 }
  },
  {
    id: "f2",
    title: "Required Trail of the Grizzly Merits",
    description: "Earn ALL: Camping, First Aid, Fire Craft, Cooking, Rope Craft, Lashing, Tool Craft, Compass. These teach basic outdoor skills.",
    level: "frontiersman",
    position: { top: 88, left: 85 }
  },
  {
    id: "f3",
    title: "Rangers & Faith Basics",
    description: "Explain the plan of salvation and the Royal Rangers emblem to a leader.",
    level: "frontiersman",
    position: { top: 85, left: 60 }
  },
  {
    id: "f4",
    title: "Complete Frontiersman Packet",
    description: "Fill out the workbook, get all leader and sponsor signatures. This proves you are ready.",
    level: "frontiersman",
    position: { top: 80, left: 72 }
  },
  {
    id: "f5",
    title: "Attend the Frontier Adventure",
    description: "Go to the event, complete all activities, and turn in your packet to become a Frontiersman.",
    level: "frontiersman",
    position: { top: 76, left: 55 }
  },

  // BUCKSKIN (Middle Left)
  {
    id: "b1",
    title: "Active Frontiersman",
    description: "Must already be a Frontiersman in good standing with your chapter.",
    level: "buckskin",
    position: { top: 62, left: 35 }
  },
  {
    id: "b2",
    title: "Required Advancement Work",
    description: "Complete one Frontier-level merit (Arrowhead or Scope) and any chapter-required skills.",
    level: "buckskin",
    position: { top: 58, left: 22 }
  },
  {
    id: "b3",
    title: "Serve through Trappers Brigade",
    description: "Participate in service projects to show the FCF value of 'To Give and To Serve'.",
    level: "buckskin",
    position: { top: 52, left: 30 }
  },
  {
    id: "b4",
    title: "Complete Buckskin Packet",
    description: "Fill out the workbook, get required signatures, and receive approval to advance.",
    level: "buckskin",
    position: { top: 48, left: 15 }
  },
  {
    id: "b5",
    title: "Attend the Buckskin Challenge",
    description: "Attend the event, complete challenge requirements, and turn in your packet to become Buckskin.",
    level: "buckskin",
    position: { top: 44, left: 25 }
  },

  // WILDERNESS (Top Right - Summit)
  {
    id: "w1",
    title: "Active Buckskin",
    description: "Must already be Buckskin and continue serving and participating.",
    level: "wilderness",
    position: { top: 35, left: 60 }
  },
  {
    id: "w2",
    title: "Advanced Skill Requirements",
    description: "Complete required advanced merits and any chapter-approved wilderness skills showing mastery.",
    level: "wilderness",
    position: { top: 30, left: 78 }
  },
  {
    id: "w3",
    title: "Lead and Mentor",
    description: "Mentor a younger Frontiersman, serve in leadership, and set the example in attitude.",
    level: "wilderness",
    position: { top: 24, left: 65 }
  },
  {
    id: "w4",
    title: "Complete Wilderness Packet",
    description: "Fill out the workbook, get sponsor/leader approval to attend the final event.",
    level: "wilderness",
    position: { top: 18, left: 78 }
  },
  {
    id: "w5",
    title: "Attend Wilderness Vigil",
    description: "Attend the final event, complete all requirements, and turn in your packet to complete the Trail.",
    level: "wilderness",
    position: { top: 10, left: 85 }
  }
];
