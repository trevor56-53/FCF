
import { TerritoryId } from "./fcfTerritories";

export type { TerritoryId } from "./fcfTerritories";

export interface LeadershipRole {
  role: string;
  name: string;
  fcfName?: string;
  notes?: string;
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
  { role: "Chairman", name: "", fcfName: "", notes: "" },
  { role: "President", name: "", fcfName: "", notes: "" },
  { role: "Vice President", name: "", fcfName: "", notes: "" },
  { role: "Scribe", name: "", fcfName: "", notes: "" },
  { role: "Historian", name: "", fcfName: "", notes: "" },
  { role: "Field Advisor", name: "", fcfName: "", notes: "" },
  { role: "Emeritus Member", name: "", fcfName: "", notes: "" },
  { role: "Territorial Representative", name: "", fcfName: "", notes: "" },
  { role: "National Scout", name: "", fcfName: "", notes: "" },
  { role: "Territorial Scout", name: "", fcfName: "", notes: "" }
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
    leadership: [
      ...blankLeadership().filter(r => !["Territorial Representative", "Territorial Scout"].includes(r.role)),
      { role: "Territorial Representative", name: "Pete Seilheymer", fcfName: "Fierce Badger", notes: "2023-2025" },
      { role: "Territorial Scout", name: "Ezekiel Taylor", fcfName: "Sparrow", notes: "Sierra Grizzley (2025-2027)" }
    ],
    contact: { email: "", phone: "" },
    chapters: [], 
    camps: []
  },
  trappers: {
    id: "trappers",
    name: "Trappers Territory",
    color: "#5F9EA0", // CadetBlue
    leadership: [
      ...blankLeadership().filter(r => !["Territorial Representative", "Territorial Scout"].includes(r.role)),
      { role: "Territorial Representative", name: "CW Long", fcfName: "Tinner", notes: "2023-2025" },
      { role: "Territorial Scout", name: "", fcfName: "", notes: "No 2025-2027 entry listed" }
    ],
    contact: { email: "", phone: "" },
    chapters: [],
    camps: []
  },
  plainsmen: {
    id: "plainsmen",
    name: "Plainsmen Territory",
    color: "#DAA520", // GoldenRod
    leadership: [
      ...blankLeadership().filter(r => !["Territorial Representative", "Territorial Scout"].includes(r.role)),
      { role: "Territorial Representative", name: "Ted Schmidt", fcfName: "Oak", notes: "New Mexico (2023-2025)" },
      { role: "Territorial Scout", name: "Nathan Phillips", fcfName: "Soul Hunter", notes: "Jedediah Smith (2025-2027)" }
    ],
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
    leadership: [
      ...blankLeadership().filter(r => !["Territorial Representative", "Territorial Scout"].includes(r.role)),
      { role: "Territorial Representative", name: "Brett Tindall", fcfName: "Thunderbird", notes: "2023-2025" },
      { role: "Territorial Scout", name: "", fcfName: "", notes: "No 2025-2027 entry listed" }
    ],
    contact: { email: "", phone: "" },
    chapters: [],
    camps: ["Camp Jo-Ota (Clarence, MO)"]
  },
  voyagers_rivermen: {
    id: "voyagers_rivermen",
    name: "Voyagers & Rivermen Territory",
    color: "#556B2F", // DarkOliveGreen
    leadership: [
      ...blankLeadership().filter(r => !["Territorial Representative", "Territorial Scout"].includes(r.role)),
      { role: "Territorial Representative (Rivermen)", name: "Bob Triphahn", fcfName: "Two Forks", notes: "2023-2025" },
      { role: "Territorial Representative (Voyagers)", name: "Rick Dostal", fcfName: "Simon Tanner", notes: "2023-2025" },
      { role: "Territorial Scout", name: "Parker Smith", fcfName: "Soaring Eagle", notes: "Voyagers (2023-2025)" }
    ],
    contact: { email: "", phone: "" },
    chapters: [], 
    camps: ["Camp Dubois (Illinois)"]
  },
  riflemen: {
    id: "riflemen",
    name: "Riflemen Territory",
    color: "#CD853F", // Peru
    leadership: [
      ...blankLeadership().filter(r => !["Territorial Representative", "Territorial Scout"].includes(r.role)),
      { role: "Territorial Representative", name: "John Robinson", fcfName: "Highland Spirit", notes: "2023-2025" },
      { role: "Territorial Scout", name: "Timothy Church", fcfName: "Problee", notes: "Creek Chapter (2023-2025)" }
    ],
    contact: { email: "", phone: "" },
    chapters: [],
    camps: ["Camp Wilderness (Fort Meade, FL)"]
  },
  colonials: {
    id: "colonials",
    name: "Colonials Territory",
    color: "#2F4F4F", // DarkSlateGray
    leadership: [
      ...blankLeadership().filter(r => !["Territorial Representative", "Territorial Scout"].includes(r.role)),
      { role: "Territorial Representative", name: "Brian Miller", fcfName: "Patches", notes: "2023-2025" },
      { role: "Territorial Scout", name: "Marcos Ramos", fcfName: "Running Elk", notes: "2023-2025" }
    ],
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
    leadership: blankLeadership(),
    contact: { email: "", phone: "" },
    chapters: [],
    camps: []
  }
};

// Strict state assignment covering ALL 50 states
// Derived from the user's specific request
export const TERRITORY_TO_STATES: Partial<Record<TerritoryId, string[]>> = {
  plainsmen: ["OK", "KS", "TX", "LA", "NM", "AR"],
  voyagers_rivermen: ["IL", "IN", "OH", "MI", "WI", "MN"],
  colonials: ["ME", "NH", "VT", "MA", "RI", "CT", "NY", "PA", "NJ", "DE", "MD", "VA", "WV"],
  riflemen: ["FL", "GA", "AL", "MS", "TN", "NC", "SC"],
  explorers: ["MO", "IA", "NE", "ND", "SD", "KY"],
  trappers: ["WA", "OR", "ID", "MT", "WY", "AK"],
  mountainmen: ["CA", "AZ", "NV", "UT", "CO", "HI"]
};

export const STATE_TO_TERRITORY: Record<string, TerritoryId> = {};

// Build map
Object.entries(TERRITORY_TO_STATES).forEach(([tId, states]) => {
  if (states) {
    states.forEach(state => {
      STATE_TO_TERRITORY[state] = tId as TerritoryId;
    });
  }
});

export function getTerritoryByState(stateCode: string): TerritoryMeta {
  const tId = STATE_TO_TERRITORY[stateCode] || "unassigned";
  return TERRITORY_META[tId];
}

export function getTerritoryData(tId: TerritoryId): TerritoryMeta {
  return TERRITORY_META[tId];
}
