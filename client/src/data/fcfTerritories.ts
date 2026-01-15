
export type TerritoryId = 
  | "mountainmen"
  | "southermen"
  | "plainsmen"
  | "south_central"
  | "midwest"
  | "colonials";

export interface TerritoryMeta {
  id: TerritoryId;
  name: string;
  color: string; // Hex color for the map
  description?: string;
  labelPosition: { top: number; left: number }; // Percentage 0-100
}

export const TERRITORY_META: Record<TerritoryId, TerritoryMeta> = {
  mountainmen: {
    id: "mountainmen",
    name: "Mountainmen",
    color: "#8B4513", // SaddleBrown
    labelPosition: { top: 35, left: 20 },
  },
  southermen: {
    id: "southermen",
    name: "Southermen",
    color: "#CD853F", // Peru
    labelPosition: { top: 65, left: 20 },
  },
  plainsmen: {
    id: "plainsmen",
    name: "Plainsmen",
    color: "#DAA520", // GoldenRod
    labelPosition: { top: 35, left: 42 },
  },
  south_central: {
    id: "south_central",
    name: "South Central",
    color: "#A0522D", // Sienna
    labelPosition: { top: 75, left: 45 },
  },
  midwest: {
    id: "midwest",
    name: "Midwest",
    color: "#556B2F", // DarkOliveGreen
    labelPosition: { top: 40, left: 62 },
  },
  colonials: {
    id: "colonials",
    name: "Colonials",
    color: "#2F4F4F", // DarkSlateGray
    labelPosition: { top: 40, left: 85 },
  },
};

// Strict state assignment based on the request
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

// Invert the map for O(1) lookups: State Code -> Territory ID
export const STATE_TO_TERRITORY: Record<string, TerritoryId> = {};

// Build the inverted map
(function buildStateMap() {
  Object.entries(TERRITORY_TO_STATES).forEach(([territoryId, states]) => {
    states.forEach(state => {
      STATE_TO_TERRITORY[state] = territoryId as TerritoryId;
    });
  });
})();

// Helper functions
export const getTerritoryByState = (stateCode: string): TerritoryMeta | undefined => {
  const territoryId = STATE_TO_TERRITORY[stateCode];
  if (!territoryId) return undefined;
  return TERRITORY_META[territoryId];
};

export const getFillForTerritory = (stateCode: string): string => {
  const territory = getTerritoryByState(stateCode);
  return territory ? territory.color : "#D3D3D3"; // Default gray for unassigned
};
