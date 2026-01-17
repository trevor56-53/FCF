import frontiersmanMap from "@assets/generated_images/frontiersman_valley_trail_map.png";
import buckskinMap from "@assets/generated_images/buckskin_forest_trail_map.png";
import wildernessMap from "@assets/generated_images/wilderness_mountain_trail_map.png";

export type StepType = "check" | "proofUpload" | "serviceGate";

export interface MapStep {
  id: string;
  label: string;
  type: StepType;
  requiredPointsMin?: number;
  requiredTrappers?: string;
}

export interface MapGate {
  requiresAchievement: string;
}

export interface AdvancementMap {
  title: string;
  theme: string;
  bg: string;
  intro: string;
  gate?: MapGate;
  steps: MapStep[];
  unlocks?: string;
}

export const advancementMaps: Record<string, AdvancementMap> = {
  frontiersman: {
    title: "Frontiersman",
    theme: "Valley Trail",
    bg: frontiersmanMap,
    intro: "Complete these steps to earn Frontiersman.",
    steps: [
      { id: "age_grade", label: "Meet age/grade requirement (11+ and 5th grade graduate)", type: "check" },
      { id: "frontier_adventure", label: "Complete Frontier Adventure event", type: "proofUpload" },
      { id: "five_logs", label: "Explain the meaning of the 5 Logs of FCF", type: "check" },
      { id: "flint_steel", label: "Demonstrate fire with flint & steel", type: "proofUpload" },
      { id: "pledge", label: "Recite the FCF Pledge", type: "check" }
    ],
    unlocks: "buckskin"
  },

  buckskin: {
    title: "Buckskin",
    theme: "Forest Trail",
    bg: buckskinMap,
    intro: "Complete these steps to earn Buckskin.",
    gate: { requiresAchievement: "frontiersman" },
    steps: [
      { id: "company_trapper", label: "Earn Trappers Brigade: Company Trapper", type: "serviceGate", requiredPointsMin: 20, requiredTrappers: "Company Trapper" },
      { id: "merit_one", label: "Complete 1 Frontier Scope OR Frontier Arrowhead merit", type: "proofUpload" },
      { id: "trace", label: "Participate in a Chapter or District FCF Trace", type: "proofUpload" },
      { id: "primitive_outfit", label: "Make a primitive outfit", type: "proofUpload" },
      { id: "possibles_bag_horn", label: "Make a possibles bag and horn", type: "proofUpload" }
    ],
    unlocks: "wilderness"
  },

  wilderness: {
    title: "Wilderness",
    theme: "Mountain Trail",
    bg: wildernessMap,
    intro: "Complete these steps to earn Wilderness.",
    gate: { requiresAchievement: "buckskin" },
    steps: [
      { id: "bourgeois_trapper", label: "Earn Trappers Brigade: Bourgeois Trapper", type: "serviceGate", requiredPointsMin: 60, requiredTrappers: "Bourgeois Trapper" },
      { id: "vigil", label: "Complete the Wilderness Vigil", type: "proofUpload" },
      { id: "woodsmanship", label: "Demonstrate advanced woodsmanship skills", type: "proofUpload" },
      { id: "mentor", label: "Mentor a younger Frontiersman", type: "proofUpload" },
      { id: "leadership_role", label: "Serve in a leadership role within the chapter", type: "proofUpload" }
    ]
  }
};

export const markerPositions: Record<string, Array<{ top: string; left: string }>> = {
  frontiersman: [
    { top: "85%", left: "50%" },
    { top: "68%", left: "45%" },
    { top: "52%", left: "55%" },
    { top: "35%", left: "48%" },
    { top: "18%", left: "50%" }
  ],
  buckskin: [
    { top: "88%", left: "45%" },
    { top: "72%", left: "55%" },
    { top: "55%", left: "42%" },
    { top: "38%", left: "58%" },
    { top: "20%", left: "50%" }
  ],
  wilderness: [
    { top: "88%", left: "55%" },
    { top: "70%", left: "40%" },
    { top: "52%", left: "60%" },
    { top: "35%", left: "45%" },
    { top: "15%", left: "50%" }
  ]
};
