export interface Event {
  id: string;
  title: string;
  date: string;
  type: "Trace" | "Rendezvous" | "Territorial Rendezvous" | "Joint Territorial";
  location: string;
  price: string;
  imageUrl?: string;
  joiningTerritories?: string[];
  registrationLink?: string;
}

export const DEFAULT_EVENTS: Event[] = [
  { 
    id: "e1", 
    title: "National Trace", 
    date: "Oct 12-14, 2026", 
    type: "Trace", 
    location: "Eagle Rock Outpost", 
    price: "$45.00" 
  },
  { 
    id: "e2", 
    title: "Regional Rendezvous", 
    date: "Nov 05-07, 2026", 
    type: "Rendezvous", 
    location: "Timberline Ridge", 
    price: "$35.00" 
  },
  { 
    id: "e3", 
    title: "Western Joint Territorial", 
    date: "Jan 15-17, 2027", 
    type: "Joint Territorial", 
    location: "Canyon River Camp", 
    price: "$60.00",
    joiningTerritories: ["Explorers", "Plainsmen", "Trappers"]
  }
];

export interface ContactInfo {
  email: string;
  phone: string;
  address: string;
  motto: string;
  mottoTranslation: string;
}

export const DEFAULT_CONTACT: ContactInfo = {
  email: "Trevormccrate@gmail.com",
  phone: "918-527-4236",
  address: "Trevor McCrate, Oklahoma FCF",
  motto: "Ad Dare Servire",
  mottoTranslation: "To Give and To Serve"
};
