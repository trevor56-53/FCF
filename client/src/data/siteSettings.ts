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

export const DEFAULT_EVENTS: Event[] = [];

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
