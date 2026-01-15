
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
    id: "trappers",
    name: "Trappers Territory",
    leadership: [
      { role: "Territory Rep", name: "John 'Grizzly' Adams" },
      { role: "Scribe", name: "William Clark" }
    ]
  },
  {
    id: "mountainmen",
    name: "Mountainmen Territory",
    leadership: [
      { role: "Territory Rep", name: "Jim Bridger" },
      { role: "Scout", name: "Jedediah Smith" }
    ]
  },
  {
    id: "plainsmen",
    name: "Plainsmen Territory",
    leadership: [
      { role: "Territory Rep", name: "Davy Crockett" },
      { role: "Field Advisor", name: "Kit Carson" }
    ]
  },
  {
    id: "voyagers",
    name: "Voyagers Territory",
    leadership: [
      { role: "Territory Rep", name: "Louis Joliet" },
      { role: "Historian", name: "Jacques Marquette" }
    ]
  },
  {
    id: "colonials",
    name: "Colonials Territory",
    leadership: [
      { role: "Territory Rep", name: "Daniel Boone" },
      { role: "Chaplain", name: "Simon Kenton" }
    ]
  },
  // Add more as needed based on the map
];

export const CHAPTER_DATA: EntityData[] = [
  {
    id: "rough_riders",
    name: "Rough Riders Chapter",
    leadership: [
      { role: "President", name: "Teddy R." },
      { role: "Scribe", name: "Unknown" }
    ]
  },
  {
    id: "hawken_rifle",
    name: "Hawken Rifle Chapter",
    leadership: [
      { role: "President", name: "Jacob Hawken" },
      { role: "Scribe", name: "Samuel Hawken" }
    ]
  },
  {
    id: "old_hickory",
    name: "Old Hickory Chapter",
    leadership: [
      { role: "President", name: "Andrew Jackson" },
      { role: "Scribe", name: "Unknown" }
    ]
  },
  // Add placeholders for others shown on map
];
