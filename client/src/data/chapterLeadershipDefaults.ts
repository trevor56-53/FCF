
export type Slot = {
  id: string;
  title: string;
  personName: string;
  nickname: string;
  notes: string;
};

export const DEFAULT_LEADERSHIP_SLOTS: Slot[] = [
  { id: "1", title: "Territory President", personName: "", nickname: "", notes: "" },
  { id: "2", title: "Territory Vice President", personName: "", nickname: "", notes: "" },
  { id: "3", title: "Territory Scribe", personName: "", nickname: "", notes: "" },
  { id: "4", title: "Territory Historian", personName: "", nickname: "", notes: "" },
  { id: "5", title: "Chapter President", personName: "", nickname: "", notes: "" },
  { id: "6", title: "Chapter Vice President", personName: "", nickname: "", notes: "" },
  { id: "7", title: "Chapter Scribe", personName: "", nickname: "", notes: "" },
  { id: "8", title: "Chapter Scout", personName: "", nickname: "", notes: "" }
];
