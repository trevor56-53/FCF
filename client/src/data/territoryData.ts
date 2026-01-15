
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
    id: "spanish_explorers",
    name: "Spanish Explorers Territory",
    leadership: [
      { role: "Territory Rep", name: "Juan Bautista" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "mountainmen",
    name: "Mountainmen Territory",
    leadership: [
      { role: "Territory Rep", name: "Jim Bridger" },
      { role: "Scout", name: "Vacant" }
    ]
  },
  {
    id: "trappers",
    name: "Trappers Territory",
    leadership: [
      { role: "Territory Rep", name: "John 'Grizzly' Adams" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "lone_star",
    name: "Lone Star Territory",
    leadership: [
      { role: "Territory Rep", name: "Sam Houston" },
      { role: "Field Advisor", name: "Vacant" }
    ]
  },
  {
    id: "voyagers",
    name: "Voyageurs Territory",
    leadership: [
      { role: "Territory Rep", name: "Louis Joliet" },
      { role: "Historian", name: "Vacant" }
    ]
  },
  {
    id: "pioneers",
    name: "Pioneers Territory",
    leadership: [
      { role: "Territory Rep", name: "William Clark" },
      { role: "Chaplain", name: "Vacant" }
    ]
  },
  {
    id: "old_hickory",
    name: "Old Hickory Territory",
    leadership: [
      { role: "Territory Rep", name: "Andrew Jackson" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "keystone",
    name: "Keystone Territory",
    leadership: [
      { role: "Territory Rep", name: "Ben Franklin" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "seminoles",
    name: "Seminoles Territory",
    leadership: [
      { role: "Territory Rep", name: "Osceola" },
      { role: "Scout", name: "Vacant" }
    ]
  },
  {
    id: "cracker",
    name: "Cracker Territory",
    leadership: [
      { role: "Territory Rep", name: "Unknown" },
      { role: "Scribe", name: "Vacant" }
    ]
  },
  {
    id: "denali",
    name: "Denali Territory",
    leadership: [
      { role: "Territory Rep", name: "Unknown" },
      { role: "Scout", name: "Vacant" }
    ]
  }
];

export const CHAPTER_DATA: EntityData[] = [
  // West Coast
  {
    id: "el_rio_colorado",
    name: "El Rio Colorado Chapter",
    leadership: [
      { role: "President", name: "Unknown" },
      { role: "Scribe", name: "Unknown" }
    ]
  },
  // Mountain West
  {
    id: "washakie",
    name: "Washakie Chapter",
    leadership: [
      { role: "President", name: "Unknown" },
      { role: "Scribe", name: "Unknown" }
    ]
  },
  {
    id: "kit_carson",
    name: "Kit Carson Chapter",
    leadership: [
      { role: "President", name: "Kit Carson" },
      { role: "Scribe", name: "Unknown" }
    ]
  },
  // Plains
  {
    id: "hawken_rifle",
    name: "Hawken Rifle Chapter",
    leadership: [
      { role: "President", name: "Jacob Hawken" },
      { role: "Scribe", name: "Samuel Hawken" }
    ]
  },
  // Midwest
  {
    id: "north_star",
    name: "North Star Chapter",
    leadership: [
      { role: "President", name: "Unknown" },
      { role: "Scribe", name: "Unknown" }
    ]
  },
  {
    id: "lewis_clark",
    name: "Lewis & Clark Chapter",
    leadership: [
      { role: "President", name: "Meriwether Lewis" },
      { role: "Scribe", name: "Unknown" }
    ]
  },
  {
    id: "daniel_boone",
    name: "Daniel Boone Chapter",
    leadership: [
      { role: "President", name: "Daniel Boone" },
      { role: "Scribe", name: "Unknown" }
    ]
  },
  // South
  {
    id: "alamo",
    name: "San Jacinto Chapter",
    leadership: [
      { role: "President", name: "Unknown" },
      { role: "Scribe", name: "Unknown" }
    ]
  },
  // East
  {
    id: "fort_pitt",
    name: "Fort Pitt Chapter",
    leadership: [
      { role: "President", name: "Unknown" },
      { role: "Scribe", name: "Unknown" }
    ]
  },
  {
    id: "seminole",
    name: "Seminole Chapter",
    leadership: [
      { role: "President", name: "Unknown" },
      { role: "Scribe", name: "Unknown" }
    ]
  }
];
