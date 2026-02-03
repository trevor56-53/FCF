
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

export const TERRITORY_CHAPTERS: Record<string, string[]> = {
  "Colonials": [
    "Adirondack",
    "Blue Ridge",
    "George Washington",
    "John Fenwick",
    "Kanawha",
    "Kings Pine",
    "Minutemen",
    "Pathfinder"
  ],
  "Explorers": [
    "Chippewa",
    "Davy Crockett",
    "Fort Kearney",
    "Hugh Glass",
    "Lewis and Clark",
    "North Star",
    "Rough Riders"
  ],
  "Mountainmen": [
    "El Dorado",
    "Gila River",
    "Grand Canyon",
    "High Sierra",
    "Kamehameha",
    "Kit Carson",
    "Sequoia",
    "Sierra Grizzly"
  ],
  "Plainsmen": [
    "Los Azteca",
    "El Rio Colorado",
    "El Vaquero",
    "Hawken Rifle",
    "Indian Nation",
    "Jedediah Smith",
    "Juan Sequin",
    "Palo Duro",
    "Shawnee Trail",
    "Texas Independence"
  ],
  "Riflemen": [
    "Agueybana",
    "Appalachee",
    "Creek",
    "Cheroqui",
    "Okefenokee",
    "Old Hickory",
    "Ponce de Leon",
    "Seminole",
    "Swamp Fox"
  ],
  "Rivermen": [],
  "Trappers": [
    "Chief Washakie",
    "Denali Frontiersmen",
    "Hudson Bay",
    "Jim Bridger",
    "Little Big Horn",
    "Marcus Whitman"
  ],
  "Voyagers": []
};

export const CHAPTER_DATA: EntityData[] = [];
