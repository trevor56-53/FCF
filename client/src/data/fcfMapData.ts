
export type TerritoryId = 
  | "mountainmen"
  | "trappers"
  | "plainsmen"
  | "explorers"
  | "voyagers_rivermen"
  | "riflemen"
  | "colonials"
  | "unassigned";

export interface LeadershipRole {
  role: string;
  name: string;
}

export interface ChapterInfo {
  name: string;
  location?: string;
  leadership: LeadershipRole[];
}

export interface TerritoryMeta {
  id: TerritoryId;
  name: string;
  color: string;
  leadership: LeadershipRole[];
  contact: {
    email: string;
    phone: string;
  };
  chapters: ChapterInfo[];
  camps: string[];
}

// Helper to create blank leadership structure
const blankLeadership = (): LeadershipRole[] => [
  { role: "Territory President", name: "" },
  { role: "Territory Vice President", name: "" },
  { role: "Territory Scribe", name: "" },
  { role: "Territory Treasurer", name: "" },
  { role: "Territory Chaplain", name: "" },
  { role: "Territory Ranger Rep / Advisor", name: "" }
];

const blankChapterLeadership = (): LeadershipRole[] => [
  { role: "Chapter Chairman", name: "" },
  { role: "Chapter President", name: "" },
  { role: "Chapter Scribe", name: "" },
  { role: "Chapter Contact", name: "" }
];

export const TERRITORY_META: Record<TerritoryId, TerritoryMeta> = {
  mountainmen: {
    id: "mountainmen",
    name: "Mountainmen Territory",
    color: "#8B4513", // SaddleBrown
    leadership: blankLeadership(),
    contact: { email: "", phone: "" },
    chapters: [], // Notes: first FCF chapter organized in SoCal
    camps: []
  },
  trappers: {
    id: "trappers",
    name: "Trappers Territory",
    color: "#5F9EA0", // CadetBlue
    leadership: blankLeadership(),
    contact: { email: "", phone: "" },
    chapters: [], // Notes: chapters are local to districts
    camps: []
  },
  plainsmen: {
    id: "plainsmen",
    name: "Plainsmen Territory",
    color: "#DAA520", // GoldenRod
    leadership: blankLeadership(),
    contact: { email: "", phone: "" },
    chapters: [
      { name: "El Rio Colorado", location: "Central Latin", leadership: blankChapterLeadership() },
      { name: "Azteca", location: "Texas Louisiana", leadership: blankChapterLeadership() },
      { name: "Hawken Rifle", location: "Kansas", leadership: blankChapterLeadership() },
      { name: "Jedediah Strong Smith", location: "New Mexico", leadership: blankChapterLeadership() },
      { name: "Shawnee Trail", location: "North Texas", leadership: blankChapterLeadership() },
      { name: "Indian Nation", location: "Oklahoma", leadership: blankChapterLeadership() },
      { name: "Texas Independence", location: "South Texas", leadership: blankChapterLeadership() },
      { name: "Palo Duro", location: "West Texas", leadership: blankChapterLeadership() }
    ],
    camps: []
  },
  explorers: {
    id: "explorers",
    name: "Explorers Territory",
    color: "#4682B4", // SteelBlue
    leadership: blankLeadership(),
    contact: { email: "", phone: "" },
    chapters: [],
    camps: ["Camp Jo-Ota (Clarence, MO)"]
  },
  voyagers_rivermen: {
    id: "voyagers_rivermen",
    name: "Voyagers & Rivermen Territory",
    color: "#556B2F", // DarkOliveGreen
    leadership: blankLeadership(),
    contact: { email: "", phone: "" },
    chapters: [], // Notes: chapters are local to districts
    camps: ["Camp Dubois (Illinois)"]
  },
  riflemen: {
    id: "riflemen",
    name: "Riflemen Territory",
    color: "#CD853F", // Peru
    leadership: blankLeadership(),
    contact: { email: "", phone: "" },
    chapters: [],
    camps: ["Camp Wilderness (Fort Meade, FL)"]
  },
  colonials: {
    id: "colonials",
    name: "Colonials Territory",
    color: "#2F4F4F", // DarkSlateGray
    leadership: blankLeadership(),
    contact: { email: "", phone: "" },
    chapters: [
      { name: "George Washington Chapter", leadership: blankChapterLeadership() }
    ],
    camps: []
  },
  unassigned: {
    id: "unassigned",
    name: "Unassigned / Needs Assignment",
    color: "#A9A9A9", // DarkGray
    leadership: [],
    contact: { email: "", phone: "" },
    chapters: [],
    camps: []
  }
};

// Strict state assignment based on the request
// Unassigned states will default to 'unassigned' via logic
export const TERRITORY_TO_STATES: Partial<Record<TerritoryId, string[]>> = {
  plainsmen: ["OK", "KS", "TX", "LA", "NM"],
  trappers: ["OR", "WA", "ID"],
  mountainmen: ["CA", "AZ", "NV", "UT", "HI"], // CA mapped fully to Mountainmen for now (Southern CA specified)
  explorers: ["MO"],
  riflemen: ["FL"],
  voyagers_rivermen: ["IL"],
  colonials: ["NY", "PA", "ME", "NH", "VT", "MA", "RI", "CT"], // NY, PA districts, New England
};

export const STATE_TO_TERRITORY: Record<string, TerritoryId> = {};

// Build map
Object.entries(TERRITORY_TO_STATES).forEach(([tId, states]) => {
  states.forEach(state => {
    STATE_TO_TERRITORY[state] = tId as TerritoryId;
  });
});

export function getTerritoryByState(stateCode: string): TerritoryMeta {
  const tId = STATE_TO_TERRITORY[stateCode] || "unassigned";
  return TERRITORY_META[tId];
}

export function getTerritoryData(tId: TerritoryId): TerritoryMeta {
  return TERRITORY_META[tId];
}
