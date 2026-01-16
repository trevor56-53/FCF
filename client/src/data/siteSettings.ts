export interface Event {
  id: string;
  title: string;
  date: string;
  type: string;
  desc: string;
}

export const DEFAULT_EVENTS: Event[] = [
  { id: "e1", title: "Frontier Adventure", date: "Oct 12-14", type: "Training", desc: "The entry point for all new members. Prove your skills." },
  { id: "e2", title: "Buckskin Challenge", date: "Nov 05-07", type: "Advancement", desc: "Take your woodsmanship to the next level." },
  { id: "e3", title: "Winter Trace", date: "Jan 15-17", type: "Gathering", desc: "Cold weather camping, trading, and black powder shoots." }
];

export interface ContactInfo {
  email: string;
  phone: string;
  address: string;
  motto: string;
  mottoTranslation: string;
}

export const DEFAULT_CONTACT: ContactInfo = {
  email: "support@fcf.org",
  phone: "555-0123",
  address: "National Office, 123 Ranger Way",
  motto: "Ad Dare Servire",
  mottoTranslation: "To Give and To Serve"
};
