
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
    chapters: [
      { name: "El Dorado", location: "Southern Pacific Latin", leadership: blankChapterLeadership() },
      { name: "Gila River", location: "Arizona", leadership: blankChapterLeadership() },
      { name: "Grand Canyon", location: "Southwest", leadership: blankChapterLeadership() },
      { name: "High Sierra", location: "Northern Pacific Latin", leadership: blankChapterLeadership() },
      { name: "Kamehameha", location: "Hawaii", leadership: blankChapterLeadership() },
      { name: "Kit Carson", location: "Rocky Mountain", leadership: blankChapterLeadership() },
      { name: "Sequoia", location: "Southern California", leadership: blankChapterLeadership() },
      { name: "Sierra Grizzly", location: "Northern California/Nevada", leadership: blankChapterLeadership() }
    ], 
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
    chapters: [
      { name: "Chief Washakie", location: "Wyoming", leadership: blankChapterLeadership() },
      { name: "Denali Frontiersmen", location: "Alaska", leadership: blankChapterLeadership() },
      { name: "Hudson Bay", location: "Oregon", leadership: blankChapterLeadership() },
      { name: "Jim Bridger", location: "Southern Idaho", leadership: blankChapterLeadership() },
      { name: "Little Big Horn", location: "Montana", leadership: blankChapterLeadership() },
      { name: "Marcus Whitman", location: "Northwest", leadership: blankChapterLeadership() }
    ],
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
      { name: "Los Azteca", location: "South Central Hispanic", leadership: blankChapterLeadership() },
      { name: "El Rio Colorado", location: "Central", leadership: blankChapterLeadership() },
      { name: "El Vaquero", location: "Texas Gulf Hispanic", leadership: blankChapterLeadership() },
      { name: "Hawken Rifle", location: "Kansas", leadership: blankChapterLeadership() },
      { name: "Indian Nation", location: "Oklahoma", leadership: blankChapterLeadership() },
      { name: "Jedediah Strong Smith", location: "New Mexico", leadership: blankChapterLeadership() },
      { name: "Juan Sequin", location: "Texas Louisiana Hispanic", leadership: blankChapterLeadership() },
      { name: "Palo Duro", location: "West Texas", leadership: blankChapterLeadership() },
      { name: "Shawnee Trail", location: "North Texas", leadership: blankChapterLeadership() },
      { name: "Texas Independence", location: "South Texas", leadership: blankChapterLeadership() }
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
    chapters: [
      { name: "Chippewa", location: "Wisconsin/N. Michigan", leadership: blankChapterLeadership() },
      { name: "Davy Crockett", location: "Iowa", leadership: blankChapterLeadership() },
      { name: "Fort Kearney", location: "Nebraska", leadership: blankChapterLeadership() },
      { name: "Hugh Glass", location: "South Dakota", leadership: blankChapterLeadership() },
      { name: "Lewis and Clark", location: "Northern Missouri", leadership: blankChapterLeadership() },
      { name: "North Star", location: "Minnesota", leadership: blankChapterLeadership() },
      { name: "Rough Riders", location: "North Dakota", leadership: blankChapterLeadership() }
    ],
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
    chapters: [
      // Rivermen Chapters
      { name: "Choctaw", location: "Mississippi", leadership: blankChapterLeadership() },
      { name: "Daniel Boone", location: "Southern Missouri", leadership: blankChapterLeadership() },
      { name: "Jim Bowie", location: "Louisiana", leadership: blankChapterLeadership() },
      { name: "Quapaw", location: "Arkansas", leadership: blankChapterLeadership() },
      { name: "Volunteer", location: "Tennessee", leadership: blankChapterLeadership() },
      // Voyagers Chapters
      { name: "Abe Lincoln", location: "Illinois", leadership: blankChapterLeadership() },
      { name: "Coureur de Bois", location: "Ohio", leadership: blankChapterLeadership() },
      { name: "El Vaqueros", location: "Midwest Latin", leadership: blankChapterLeadership() },
      { name: "Henry Schoolcraft", location: "Michigan", leadership: blankChapterLeadership() },
      { name: "Long Rifle", location: "Kentucky", leadership: blankChapterLeadership() },
      { name: "Simon Kenton", location: "Indiana", leadership: blankChapterLeadership() }
    ], 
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
    chapters: [
      { name: "Agueybana", location: "Puerto Rico", leadership: blankChapterLeadership() },
      { name: "Appalachee", location: "West Florida", leadership: blankChapterLeadership() },
      { name: "Creek", location: "Alabama", leadership: blankChapterLeadership() },
      { name: "Cheroqui", location: "Southern Latin", leadership: blankChapterLeadership() },
      { name: "Okefenokee", location: "Georgia", leadership: blankChapterLeadership() },
      { name: "Old Hickory", location: "North Carolina", leadership: blankChapterLeadership() },
      { name: "Ponce de Leon", location: "Florida Multicultural", leadership: blankChapterLeadership() },
      { name: "Seminole", location: "Peninsular Florida", leadership: blankChapterLeadership() },
      { name: "Swamp Fox", location: "South Carolina", leadership: blankChapterLeadership() }
    ],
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
      { name: "Adirondack", location: "New York", leadership: blankChapterLeadership() },
      { name: "Blue Ridge", location: "Potomac", leadership: blankChapterLeadership() },
      { name: "George Washington", location: "Penn/Delaware", leadership: blankChapterLeadership() },
      { name: "John Fenwick", location: "New Jersey", leadership: blankChapterLeadership() },
      { name: "Kanawha", location: "Appalachian", leadership: blankChapterLeadership() },
      { name: "Kings Pine", location: "Northern New England", leadership: blankChapterLeadership() },
      { name: "Minutemen", location: "Southern New England", leadership: blankChapterLeadership() },
      { name: "Pathfinder", location: "Spanish Eastern", leadership: blankChapterLeadership() }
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
