
export interface Leader {
  role: string;
  name: string;
}

export interface EntityData {
  id: string;
  name: string;
  leadership: Leader[];
}

export const TERRITORY_DATA: EntityData[] = [
  {
    id: "colonials",
    name: "Colonials",
    leadership: [
      { role: "Territory Rep", name: "Vacant" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "explorers",
    name: "Explorers",
    leadership: [
      { role: "Territory Rep", name: "Vacant" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "mountainmen",
    name: "Mountainmen",
    leadership: [
      { role: "Territory Rep", name: "Vacant" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "plainsmen",
    name: "Plainsmen",
    leadership: [
      { role: "Territory Rep", name: "Vacant" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "riflemen",
    name: "Riflemen",
    leadership: [
      { role: "Territory Rep", name: "Vacant" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "rivermen",
    name: "Rivermen",
    leadership: [
      { role: "Territory Rep", name: "Vacant" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "trappers",
    name: "Trappers",
    leadership: [
      { role: "Territory Rep", name: "Vacant" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "voyagers",
    name: "Voyagers",
    leadership: [
      { role: "Territory Rep", name: "Vacant" },
      { role: "Scribe", name: "Vacant" }
    ]
  }
];

export const CHAPTER_DATA: EntityData[] = [];
