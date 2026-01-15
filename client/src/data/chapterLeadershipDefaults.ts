
export type Slot = {
  id: string;
  title: string;
  personName: string;
  nickname: string;
  notes: string;
};

export const DEFAULT_LEADERSHIP_SLOTS: Slot[] = [
  { id: "1", title: "Chairman", personName: "", nickname: "", notes: "" },
  { id: "2", title: "President", personName: "", nickname: "", notes: "" },
  { id: "3", title: "Scribe", personName: "", nickname: "", notes: "" },
  { id: "4", title: "Vice President", personName: "", nickname: "", notes: "" },
  { id: "5", title: "Company Clerk", personName: "", nickname: "", notes: "" },
  { id: "6", title: "Historian", personName: "", nickname: "", notes: "" },
  { id: "7", title: "Frontiersman Rep", personName: "", nickname: "", notes: "" },
  { id: "8", title: "Buckskin Rep", personName: "", nickname: "", notes: "" },
  { id: "9", title: "Wilderness Rep", personName: "", nickname: "", notes: "" },
  { id: "10", title: "Cookie", personName: "", nickname: "", notes: "" },
  { id: "11", title: "Range Master", personName: "", nickname: "", notes: "" },
  { id: "12", title: "Field Advisor", personName: "", nickname: "", notes: "" },
  { id: "13", title: "Scout", personName: "", nickname: "", notes: "" },
  { id: "14", title: "Assistant Scout", personName: "", nickname: "", notes: "" }
];
