
export type StepLevel = "frontiersman" | "buckskin" | "wilderness";

export interface TrailStep {
  id: string;
  title: string;
  description: string;
  level: StepLevel;
  position: { top: number; left: number }; // Percentage coordinates
}

export const DEFAULT_TRAIL_STEPS: TrailStep[] = [
  // Frontiersman (Bottom Right - Start)
  {
    id: "f1",
    title: "Age Requirement Met",
    description: "Be at least 11 years old and a graduate of the 5th grade.",
    level: "frontiersman",
    position: { top: 92, left: 75 }
  },
  {
    id: "f2",
    title: "Frontier Adventure Completed",
    description: "Complete the Frontier Adventure event.",
    level: "frontiersman",
    position: { top: 88, left: 85 }
  },
  {
    id: "f3",
    title: "Active in Chartered Outpost",
    description: "Be an active member in a chartered outpost.",
    level: "frontiersman",
    position: { top: 85, left: 60 }
  },
  {
    id: "f4",
    title: "Camping Merit Earned",
    description: "Earn the Camping merit.",
    level: "frontiersman",
    position: { top: 80, left: 72 }
  },
  {
    id: "f5",
    title: "First Aid Merit Earned",
    description: "Earn the First Aid merit.",
    level: "frontiersman",
    position: { top: 76, left: 55 } // Crossing the river
  },

  // Buckskin (Middle Left)
  {
    id: "b1",
    title: "1 Year FCF Membership",
    description: "Be an active FCF member for at least one year.",
    level: "buckskin",
    position: { top: 62, left: 35 }
  },
  {
    id: "b2",
    title: "Company Trapper Achieved",
    description: "Earn the Trappers Brigade Company Trapper status.",
    level: "buckskin",
    position: { top: 58, left: 22 }
  },
  {
    id: "b3",
    title: "Buckskin Workbook Complete",
    description: "Complete the Buckskin workbook requirements.",
    level: "buckskin",
    position: { top: 52, left: 30 }
  },
  {
    id: "b4",
    title: "Buckskin Advancement Camp",
    description: "Attend and complete the Buckskin Advancement Camp.",
    level: "buckskin",
    position: { top: 46, left: 25 }
  },

  // Wilderness (Top Right - Summit)
  {
    id: "w1",
    title: "2 Year FCF Membership",
    description: "Be an active FCF member for at least two years.",
    level: "wilderness",
    position: { top: 35, left: 60 }
  },
  {
    id: "w2",
    title: "Wilderness Vigil Completed",
    description: "Complete the Wilderness Vigil.",
    level: "wilderness",
    position: { top: 30, left: 78 }
  },
  {
    id: "w3",
    title: "Bourgeois Trapper Achieved",
    description: "Earn the Trappers Brigade Bourgeois Trapper status.",
    level: "wilderness",
    position: { top: 24, left: 65 }
  },
  {
    id: "w4",
    title: "Assisted Frontier Adventure",
    description: "Assist in conducting a Frontier Adventure event.",
    level: "wilderness",
    position: { top: 18, left: 78 }
  },
  {
    id: "w5",
    title: "Mentored New FCF Member",
    description: "Mentor a new member into FCF.",
    level: "wilderness",
    position: { top: 10, left: 85 } // Summit Torch
  }
];
