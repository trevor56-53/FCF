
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
  { id: "3", title: "Vice President", personName: "", nickname: "", notes: "" },
  { id: "4", title: "Scribe", personName: "", nickname: "", notes: "" },
  { id: "5", title: "Historian", personName: "", nickname: "", notes: "" },
  { id: "6", title: "Field Advisor", personName: "", nickname: "", notes: "" },
  { id: "7", title: "Emeritus Member", personName: "", nickname: "", notes: "" },
  { id: "8", title: "Territorial Representative", personName: "", nickname: "", notes: "" },
  { id: "9", title: "National Scout", personName: "", nickname: "", notes: "" },
  { id: "10", title: "Territorial Scout", personName: "", nickname: "", notes: "" }
];
