import frontiersmanMap from "@assets/generated_images/frontiersman_valley_trail_map.png";
import buckskinMap from "@assets/generated_images/buckskin_forest_trail_map.png";
import wildernessMap from "@assets/generated_images/wilderness_mountain_trail_map.png";

export type StepType = "check" | "proofUpload" | "serviceGate" | "mentorLink";

export interface SubItem {
  id: string;
  label: string;
  type: StepType;
  requiredPointsMin?: number;
  requiredTrappers?: string;
}

export interface MapStep {
  id: string;
  label: string;
  description: string;
  subItems: SubItem[];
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
    intro: "Complete these 5 steps to earn Frontiersman.",
    steps: [
      {
        id: "begin",
        label: "Begin",
        description: "Get started on your Frontiersman journey",
        subItems: [
          { id: "get_workbook", label: "Get the Frontiersman workbook", type: "check" },
          { id: "age_grade", label: "See if you qualify (11+ and 5th grade graduate)", type: "check" },
          { id: "get_mentor", label: "Ask for help / get a mentor", type: "mentorLink" }
        ]
      },
      {
        id: "prepare",
        label: "Prepare",
        description: "Complete your workbook and learn expectations",
        subItems: [
          { id: "complete_workbook", label: "Complete the Frontiersman workbook", type: "check" },
          { id: "five_logs", label: "Learn the meaning of the 5 Logs of FCF", type: "check" },
          { id: "learn_pledge", label: "Learn the FCF Pledge", type: "check" }
        ]
      },
      {
        id: "train",
        label: "Train",
        description: "Learn and practice required skills",
        subItems: [
          { id: "flint_steel_practice", label: "Practice fire starting with flint & steel", type: "check" },
          { id: "frontier_adventure", label: "Attend a Frontier Adventure event", type: "proofUpload" },
          { id: "informal_eval", label: "Be evaluated informally by your mentor", type: "check" }
        ]
      },
      {
        id: "test",
        label: "Test",
        description: "Sign up and take the official test",
        subItems: [
          { id: "signup_test", label: "Sign up for Frontiersman testing", type: "check" },
          { id: "flint_steel_demo", label: "Demonstrate fire with flint & steel", type: "proofUpload" },
          { id: "recite_pledge", label: "Recite the FCF Pledge", type: "check" }
        ]
      },
      {
        id: "belong",
        label: "Belong",
        description: "Become a recognized member",
        subItems: [
          { id: "receive_membership", label: "Receive your Frontiersman membership", type: "check" },
          { id: "help_others", label: "Begin helping others on their journey", type: "check" }
        ]
      }
    ],
    unlocks: "buckskin"
  },

  buckskin: {
    title: "Buckskin",
    theme: "Forest Trail",
    bg: buckskinMap,
    intro: "Complete these 5 steps to earn Buckskin.",
    gate: { requiresAchievement: "frontiersman" },
    steps: [
      {
        id: "begin",
        label: "Begin",
        description: "Get started on your Buckskin journey",
        subItems: [
          { id: "get_workbook", label: "Get the Buckskin workbook", type: "check" },
          { id: "verify_frontiersman", label: "Verify you've completed Frontiersman", type: "check" },
          { id: "get_mentor", label: "Connect with a Buckskin mentor", type: "mentorLink" }
        ]
      },
      {
        id: "prepare",
        label: "Prepare",
        description: "Complete your workbook and learn expectations",
        subItems: [
          { id: "complete_workbook", label: "Complete the Buckskin workbook", type: "check" },
          { id: "learn_expectations", label: "Learn Buckskin expectations", type: "check" },
          { id: "company_trapper", label: "Work toward Company Trapper (20 service pts)", type: "serviceGate", requiredPointsMin: 20, requiredTrappers: "Company Trapper" }
        ]
      },
      {
        id: "train",
        label: "Train",
        description: "Learn and practice required skills",
        subItems: [
          { id: "merit_practice", label: "Work on Frontier Scope or Arrowhead merit", type: "check" },
          { id: "primitive_outfit_practice", label: "Practice making primitive outfit", type: "check" },
          { id: "informal_eval", label: "Be evaluated informally by your mentor", type: "check" }
        ]
      },
      {
        id: "test",
        label: "Test",
        description: "Sign up and take the official test",
        subItems: [
          { id: "signup_test", label: "Sign up for Buckskin testing", type: "check" },
          { id: "merit_complete", label: "Complete 1 Frontier Scope OR Arrowhead merit", type: "proofUpload" },
          { id: "trace", label: "Participate in a Chapter/District FCF Trace", type: "proofUpload" },
          { id: "primitive_outfit", label: "Present your primitive outfit", type: "proofUpload" },
          { id: "possibles_bag_horn", label: "Present possibles bag and horn", type: "proofUpload" }
        ]
      },
      {
        id: "belong",
        label: "Belong",
        description: "Become a recognized Buckskin member",
        subItems: [
          { id: "receive_membership", label: "Receive your Buckskin membership", type: "check" },
          { id: "mentor_frontiersmen", label: "Take responsibility for mentoring Frontiersmen", type: "check" }
        ]
      }
    ],
    unlocks: "wilderness"
  },

  wilderness: {
    title: "Wilderness",
    theme: "Mountain Trail",
    bg: wildernessMap,
    intro: "Complete these 5 steps to earn Wilderness.",
    gate: { requiresAchievement: "buckskin" },
    steps: [
      {
        id: "begin",
        label: "Begin",
        description: "Get started on your Wilderness journey",
        subItems: [
          { id: "get_workbook", label: "Get the Wilderness workbook", type: "check" },
          { id: "verify_buckskin", label: "Verify you've completed Buckskin", type: "check" },
          { id: "get_mentor", label: "Connect with a Wilderness mentor", type: "mentorLink" }
        ]
      },
      {
        id: "prepare",
        label: "Prepare",
        description: "Complete your workbook and learn expectations",
        subItems: [
          { id: "complete_workbook", label: "Complete the Wilderness workbook", type: "check" },
          { id: "learn_expectations", label: "Learn Wilderness expectations", type: "check" },
          { id: "bourgeois_trapper", label: "Work toward Bourgeois Trapper (60 service pts)", type: "serviceGate", requiredPointsMin: 60, requiredTrappers: "Bourgeois Trapper" }
        ]
      },
      {
        id: "train",
        label: "Train",
        description: "Learn and practice required skills",
        subItems: [
          { id: "woodsmanship_practice", label: "Practice advanced woodsmanship skills", type: "check" },
          { id: "mentoring", label: "Begin mentoring a younger Frontiersman", type: "proofUpload" },
          { id: "informal_eval", label: "Be evaluated informally by your mentor", type: "check" }
        ]
      },
      {
        id: "test",
        label: "Test",
        description: "Sign up and take the official test",
        subItems: [
          { id: "signup_test", label: "Sign up for Wilderness testing", type: "check" },
          { id: "vigil", label: "Complete the Wilderness Vigil", type: "proofUpload" },
          { id: "woodsmanship_demo", label: "Demonstrate advanced woodsmanship skills", type: "proofUpload" },
          { id: "leadership_role", label: "Serve in a leadership role within the chapter", type: "proofUpload" }
        ]
      },
      {
        id: "belong",
        label: "Belong",
        description: "Become a recognized Wilderness member",
        subItems: [
          { id: "receive_membership", label: "Receive your Wilderness membership", type: "check" },
          { id: "lead_others", label: "Take responsibility for leading and mentoring others", type: "check" }
        ]
      }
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
