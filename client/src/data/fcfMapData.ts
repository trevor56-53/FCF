
import { TerritoryId } from "./fcfTerritories";

export type { TerritoryId } from "./fcfTerritories";

export interface TerritoryMeta {
  id: TerritoryId;
  name: string;
  color: string;
  animals: { name: string; icon: string }[];
}

export const TERRITORY_META: Record<TerritoryId, TerritoryMeta> = {
  mountainmen: {
    id: "mountainmen",
    name: "Mountainmen",
    color: "#8B4513", // SaddleBrown
    animals: [
      { name: "Bear", icon: "🐻" },
      { name: "Eagle", icon: "🦅" },
      { name: "Bison", icon: "🦬" },
      { name: "Elk", icon: "🦌" }
    ]
  },
  southermen: {
    id: "southermen",
    name: "Southermen",
    color: "#CD853F", // Peru
    animals: [
      { name: "Coyote", icon: "🐺" },
      { name: "Eagle", icon: "🦅" }
    ]
  },
  plainsmen: {
    id: "plainsmen",
    name: "Plainsmen",
    color: "#DAA520", // GoldenRod
    animals: [
      { name: "Bison", icon: "🦬" }
    ]
  },
  south_central: {
    id: "south_central",
    name: "South Central",
    color: "#A0522D", // Sienna
    animals: [
      { name: "Armadillo", icon: "🦎" }, // distinct enough
      { name: "Wild Hog", icon: "🐗" }
    ]
  },
  midwest: {
    id: "midwest",
    name: "Midwest",
    color: "#556B2F", // DarkOliveGreen
    animals: [
      { name: "Bison", icon: "🦬" },
      { name: "Rabbit", icon: "🐇" },
      { name: "Bear", icon: "🐻" }
    ]
  },
  colonials: {
    id: "colonials",
    name: "Colonials",
    color: "#2F4F4F", // DarkSlateGray
    animals: [
      { name: "Deer", icon: "🦌" },
      { name: "Bear", icon: "🐻" },
      { name: "Seabird", icon: "🐦" }
    ]
  }
};

export const TERRITORY_TO_STATES: Record<TerritoryId, string[]> = {
  mountainmen: ["WA", "OR", "CA", "ID", "NV", "UT", "CO", "MT", "WY"],
  southermen: ["AZ", "NM"],
  plainsmen: ["ND", "SD", "NE", "KS", "OK"],
  south_central: ["TX"],
  midwest: ["MN", "WI", "MI", "IA", "IL", "IN", "OH", "MO", "AR", "KY"],
  colonials: [
    "ME", "NH", "VT", "MA", "RI", "CT", "NY", "NJ", "PA", "DE", "MD", 
    "DC", "VA", "WV", "NC", "SC", "GA", "FL", "AL", "MS", "LA", "TN"
  ]
};

export const STATE_TO_TERRITORY: Record<string, TerritoryId> = {};

// Build map
Object.entries(TERRITORY_TO_STATES).forEach(([tId, states]) => {
  states.forEach(state => {
    STATE_TO_TERRITORY[state] = tId as TerritoryId;
  });
});

export function getTerritoryByState(stateCode: string): TerritoryMeta | undefined {
  // Normalize aliases if any passed, though here we use strict codes
  const tId = STATE_TO_TERRITORY[stateCode];
  if (!tId) return undefined;
  return TERRITORY_META[tId];
}
