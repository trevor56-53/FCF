
export type TerritoryId = 
  | "mountainmen"
  | "trappers"
  | "plainsmen"
  | "explorers"
  | "voyagers_rivermen"
  | "riflemen"
  | "colonials"
  | "unassigned";

export interface TerritoryMeta {
  id: TerritoryId;
  name: string;
  color: string;
}
