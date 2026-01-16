
export type Slot = {
  id: string;
  title: string;
  personName: string;
  nickname: string;
  notes: string;
};

export const DEFAULT_LEADERSHIP_SLOTS: Slot[] = [
  { id: "1", title: "National Chairman", personName: "Rev. Karl Fleig", nickname: "Eagle Wings", notes: "Sept 2014–Present" },
  { id: "2", title: "National Coordinator", personName: "John Hembree", nickname: "", notes: "May 2019–Present" },
  { id: "3", title: "National Vice President", personName: "Open", nickname: "", notes: "Jul 2024–Present" },
  { id: "4", title: "National Scribe", personName: "Herb Gray", nickname: "", notes: "Jun 2024–Present" },
  { id: "5", title: "National Historian", personName: "Mark Craft", nickname: "Pine Wood", notes: "Mar 2018–Present" },
  { id: "6", title: "National Field Advisor", personName: "Todd Taylor", nickname: "", notes: "2019–Present" },
  { id: "7", title: "President Emeritus", personName: "Fred Deaver", nickname: "Hawkeye", notes: "Named 2003" },
  { id: "8", title: "Vice President Emeritus", personName: "Sonny Green", nickname: "Ole’ Coon", notes: "Named 2003" },
  { id: "9", title: "National Scout (2025-2027)", personName: "Julio Cortez", nickname: "Aguila Blanca", notes: "Mountainmen - El Dorado" },
  { id: "10", title: "National Scout (2025-2027)", personName: "Trevor McCrate", nickname: "Fire Eagle", notes: "Plainsmen - Indian Nation" }
];
