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
          { id: "age_grade", label: "See if you qualify (11+ and 5th grade graduate)", type: "check" },
          { id: "get_workbook", label: "Get the Frontiersman workbook", type: "check" },
          { id: "get_mentor", label: "Find a \"Paul\" — choose a mentor to walk alongside you", type: "mentorLink" }
        ]
      },
      {
        id: "prepare",
        label: "Prepare",
        description: "Complete your workbook and learn the foundations",
        subItems: [
          { id: "complete_workbook", label: "Complete the Frontiersman workbook", type: "check" },
          { id: "learn_symbol", label: "Learn the meaning of the FCF Symbol", type: "check" },
          { id: "learn_pledge", label: "Learn the FCF Pledge", type: "check" },
          { id: "memorize_scripture", label: "Memorize Matthew 22:37-40 and John 13:35", type: "check" },
          { id: "earn_merits", label: "Earn the Camping and First Aid Skills / First Aid – CPR merits", type: "check" },
          { id: "submit_application", label: "Submit application for membership to your FCF leadership team", type: "proofUpload" }
        ]
      },
      {
        id: "train",
        label: "Train",
        description: "Learn and practice required skills",
        subItems: [
          { id: "flint_steel_practice", label: "Practice fire starting with flint & steel", type: "check" },
          { id: "knife_hawk_practice", label: "Practice throwing and sticking your knife and hawk", type: "check" },
          { id: "informal_eval", label: "Be evaluated informally by your mentor", type: "check" }
        ]
      },
      {
        id: "test",
        label: "Test",
        description: "Sign up and attend the official event",
        subItems: [
          { id: "signup_test", label: "Sign up for Frontiersman testing", type: "check" },
          { id: "frontier_adventure", label: "Attend a Frontier Adventure event", type: "proofUpload" },
          { id: "receive_membership", label: "Receive your Frontiersman membership", type: "check" }
        ]
      },
      {
        id: "belong",
        label: "Belong",
        description: "Grow as a member and prepare for what's next",
        subItems: [
          { id: "sharpen_skills", label: "Sharpen your skills", type: "check" },
          { id: "gather_outfit", label: "Begin to gather items for your Outfit", type: "check" },
          { id: "torchbearer", label: "Become a Torchbearer — Memorize Matthew 28:19-20", type: "check" },
          { id: "trappers_brigade", label: "Identify opportunities for Trappers Brigade hours", type: "check" },
          { id: "fcf_name", label: "Begin to pray about your FCF Name — think about using your name to witness to others", type: "check" }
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
          { id: "get_mentor", label: "Pray and find a mentor — Find a \"Paul\" to guide you", type: "mentorLink" },
          { id: "torchbearer_witness", label: "As a Torchbearer: share your testimony and the gospel with others", type: "check" }
        ]
      },
      {
        id: "prepare",
        label: "Prepare",
        description: "Learn Buckskin requirements and develop your identity",
        subItems: [
          { id: "learn_requirements", label: "Learn Buckskin requirements", type: "check" },
          { id: "develop_outfit", label: "Develop an FCF outfit of your own", type: "check" },
          { id: "frontier_name", label: "Choose a Frontier name and pray about a scripture reference", type: "check" },
          { id: "totem_id_staff", label: "Develop a totem and ID Staff", type: "check" },
          { id: "memorize_pledge_symbol", label: "Memorize the FCF Pledge and the meaning of the FCF symbol", type: "check" },
          { id: "memorize_great_commandment", label: "Memorize the Great Commandment Scripture, Matthew 28:19-20", type: "check" },
          { id: "read_armor_bearer", label: "Read the book God's Armor Bearer Vol. 1 by Terry Nance", type: "check" },
          { id: "mentoring_meetings", label: "Complete two mentoring meetings with your mentor", type: "check" }
        ]
      },
      {
        id: "train",
        label: "Train",
        description: "Sharpen your frontier skills",
        subItems: [
          { id: "trade_skill", label: "Select a trade skill and present a sample of your work", type: "proofUpload" },
          { id: "hawk_throwing", label: "Sharpen your ability to throw a tomahawk", type: "check" },
          { id: "knife_throwing", label: "Sharpen your ability to throw a knife", type: "check" },
          { id: "flint_steel", label: "Sharpen your ability to start a fire with flint and steel", type: "check" },
          { id: "frontier_adventure", label: "Participate in at least one Frontier Adventure", type: "proofUpload" }
        ]
      },
      {
        id: "test",
        label: "Test",
        description: "Submit your application and complete the Buckskin Challenge",
        subItems: [
          { id: "submit_application", label: "Submit the Buckskin Challenge application", type: "proofUpload" },
          { id: "test_flint_steel", label: "Flint & Steel", type: "proofUpload" },
          { id: "test_primitive_fire", label: "Primitive Fire – Boiling Water", type: "proofUpload" },
          { id: "test_knife", label: "Knife Throwing", type: "proofUpload" },
          { id: "test_hawk", label: "Hawk Throwing", type: "proofUpload" },
          { id: "test_outfit", label: "Frontier Outfit", type: "proofUpload" },
          { id: "test_trade_item", label: "Frontier Trade Item", type: "proofUpload" },
          { id: "test_memorization", label: "FCF Memorization & Recitation (FCF Pledge & Symbol)", type: "check" },
          { id: "test_workbook", label: "Buckskin Workbook Completion", type: "check" },
          { id: "test_totem", label: "Development of a Personal Totem", type: "proofUpload" },
          { id: "test_id_necklace", label: "Creating an ID necklace from your Frontier Adventure Silence Stick", type: "proofUpload" }
        ]
      },
      {
        id: "belong",
        label: "Belong",
        description: "Refine your craft and grow as an Armorbearer",
        subItems: [
          { id: "refine_skills", label: "Refine your skills", type: "check" },
          { id: "refine_outfit", label: "Refine your outfit and add period-correct accessories", type: "check" },
          { id: "armorbearer", label: "Become an Armorbearer — Memorize Matthew 28:19-20", type: "check" },
          { id: "trappers_advance", label: "Identify opportunities to advance in the Trappers Brigade", type: "check" },
          { id: "service_hours", label: "Complete required Trappers Brigade service hours", type: "serviceGate", requiredPointsMin: 20, requiredTrappers: "Company Trapper" }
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
          { id: "submit_application", label: "Submit the Wilderness application to your FCF leadership", type: "proofUpload" },
          { id: "wear_pouch", label: "Wear the given Wilderness pouch two months before the vigil", type: "check" },
          { id: "complete_workbook", label: "Complete the Wilderness workbook", type: "check" }
        ]
      },
      {
        id: "prepare",
        label: "Prepare",
        description: "Deepen your experience and readiness",
        subItems: [
          { id: "active_two_years", label: "Be an active FCF member for two years", type: "check" },
          { id: "assist_adventure", label: "Assist in conducting an additional Frontier Adventure", type: "proofUpload" },
          { id: "assist_boy", label: "Assist a boy in completing the membership requirements for FCF", type: "check" },
          { id: "award_recipient", label: "Be a recipient of the Adventure Silver or the Expeditions Rangers E2 Award (Boys) / Achieve Advanced Leader Level of the OLAL (Adults)", type: "check" },
          { id: "primitive_navigation", label: "Learn Primitive Navigation", type: "check" },
          { id: "assemble_outfit", label: "Assemble a frontier outfit", type: "check" },
          { id: "create_trade_item", label: "Create a frontier trade item", type: "proofUpload" },
          { id: "frontier_cooking_shelters", label: "Gain knowledge in frontier cooking and shelters", type: "check" },
          { id: "learn_outfits", label: "Learn about common American frontiersmen's outfits", type: "check" },
          { id: "personal_encounter", label: "Prepare for a personal encounter", type: "check" }
        ]
      },
      {
        id: "train",
        label: "Train",
        description: "Master advanced frontier skills",
        subItems: [
          { id: "flint_steel_fire", label: "Flint steel / fire starting", type: "check" },
          { id: "muzzle_loading", label: "Muzzle loading or primitive archery", type: "check" },
          { id: "scripture_recitation", label: "Scripture memorization and recitation", type: "check" },
          { id: "bourgeois_trapper", label: "Achieve Bourgeois Trapper Status — Trappers Brigade", type: "serviceGate", requiredPointsMin: 60, requiredTrappers: "Bourgeois Trapper" }
        ]
      },
      {
        id: "test",
        label: "Test",
        description: "Complete the Wilderness testing and vigil",
        subItems: [
          { id: "signup_test", label: "Sign up for Wilderness testing", type: "check" },
          { id: "vigil", label: "Complete Wilderness vigil", type: "proofUpload" }
        ]
      },
      {
        id: "belong",
        label: "Belong",
        description: "Live out the Wilderness commitment",
        subItems: [
          { id: "become_warrior", label: "Become the Warrior per the workbook", type: "check" },
          { id: "continue_mentoring", label: "Continue to mentor others", type: "check" },
          { id: "give_and_serve", label: "With your personal testimony model, \"to give and to serve\"", type: "check" },
          { id: "master_skills", label: "Master your wilderness skills", type: "check" }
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
