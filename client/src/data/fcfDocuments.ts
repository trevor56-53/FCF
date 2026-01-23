export interface DocItem {
  id: string;
  title: string;
  description: string;
  filename: string;
  iconKey: string;
  available: boolean;
  externalUrl?: string;
  accessLevel: "public" | "member" | "restricted_high";
}

export interface DocSection {
  section: string;
  sectionAccessLevel?: "public" | "member" | "restricted_high";
  items: DocItem[];
}

export const FCF_DOCUMENTS: DocSection[] = [
  {
    section: "APPLICATIONS",
    sectionAccessLevel: "public",
    items: [
      {
        id: "d1",
        title: "Application for Membership (2020)",
        description: "For people interested in joining the Frontiersmen Camping Fellowship, this form gathers personal and church-related details to start the membership process.",
        filename: "8.2-Application-for-Membership-2020.pdf",
        iconKey: "membership",
        available: true,
        accessLevel: "public"
      },
      {
        id: "d2",
        title: "Application for Buckskin (2020)",
        description: "Members who have completed Frontiersman requirements use this application to document skills and service as they pursue Buckskin status.",
        filename: "8.3-Application-for-Buckskin-2020.pdf",
        iconKey: "buckskinApp",
        available: true,
        accessLevel: "public"
      },
      {
        id: "d3",
        title: "Application for Wilderness (2020)",
        description: "Designed for Buckskin Frontiersmen seeking the highest level of advancement, this application verifies completion of previous requirements and significant leadership experience.",
        filename: "8.4-Application-for-Wilderness-2020.pdf",
        iconKey: "wildernessApp",
        available: true,
        accessLevel: "public"
      },
      {
        id: "d4",
        title: "Trappers Brigade Application (2017)",
        description: "Records a member's participation and advancement within the Trappers Brigade program, including service hours and leadership roles.",
        filename: "8.11-Trappers-Brigade-Application-2017.pdf",
        iconKey: "trappers",
        available: true,
        accessLevel: "public"
      },
      {
        id: "d5",
        title: "Outstanding Service Award Application",
        description: "Used to nominate a member who has provided notable service within FCF at the chapter, district, or national level.",
        filename: "FCF-Outstanding-Service-Award-Application.pdf",
        iconKey: "serviceAward",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/applications/FCF%20Outstanding%20Service%20Award%20Application.pdf",
        accessLevel: "public"
      },
      {
        id: "d6",
        title: "Flame of Honor Application",
        description: "The official nomination form for FCF's highest recognition, acknowledging extraordinary leadership, mentorship, and selfless service.",
        filename: "Flame-of-Honor-Application.pdf",
        iconKey: "flameHonor",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/applications/Flame%20of%20Honor%20Application.pdf",
        accessLevel: "public"
      },
      {
        id: "d7",
        title: "Flame of Honor Policies & Procedures",
        description: "Explains eligibility requirements, nomination steps, and approval guidelines for the Flame of Honor award.",
        filename: "7.4-Flame-of-Honor-Policies-and-Procedures.pdf",
        iconKey: "flamePolicies",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/applications/7.4%20Flame%20of%20Honor%20Policies%20and%20Procedures.pdf",
        accessLevel: "public"
      }
    ]
  },
  {
    section: "WORKBOOKS",
    sectionAccessLevel: "member",
    items: [
      {
        id: "d8",
        title: "Frontiersmen Workbook (2023)",
        description: "A guide for new members outlining core skills, activities and foundational requirements for achieving the Frontiersman rank.",
        filename: "Frontiersmen-Workbook-2023.pdf",
        iconKey: "frontiersmenWb",
        available: true,
        accessLevel: "member"
      },
      {
        id: "d9",
        title: "Buckskin Workbook (2017)",
        description: "Provides structured lessons and record-keeping for members working toward Buckskin advancement, emphasizing skills and service.",
        filename: "Buckskin-Workbook-2017.pdf",
        iconKey: "buckskinWb",
        available: true,
        accessLevel: "member"
      },
      {
        id: "d10",
        title: "Wilderness Workbook (2017)",
        description: "An advanced workbook focusing on leadership development, mentorship responsibilities and in-depth frontier skills needed for Wilderness status.",
        filename: "Wilderness-Workbook-2017.pdf",
        iconKey: "wildernessWb",
        available: true,
        accessLevel: "member"
      },
      {
        id: "d11",
        title: "FCF Mentor's Guide",
        description: "Offers guidance and resources for experienced members who mentor others through their FCF journey and advancement.",
        filename: "FCF-Mentors-Guide.pdf",
        iconKey: "mentorsGuide",
        available: true,
        accessLevel: "member"
      }
    ]
  },
  {
    section: "SCOUT INFO",
    sectionAccessLevel: "member",
    items: [
      {
        id: "d12",
        title: "Scout Application & Testing Packet (2017)",
        description: "Contains the application and testing materials required for scouts aiming to achieve FCF Scout recognition, including written and practical evaluations.",
        filename: "Scout-Application-Testing-Packet-2017.pdf",
        iconKey: "scoutPacket",
        available: true,
        accessLevel: "member"
      },
      {
        id: "d13",
        title: "Personal Reference Form",
        description: "A standard form for references to provide character and leadership assessments for applicants pursuing advancement or leadership roles.",
        filename: "8.9-Personal-Reference-Form.pdf",
        iconKey: "referenceForm",
        available: true,
        accessLevel: "member"
      },
      {
        id: "d14",
        title: "FCF Scout Handbook (2018)",
        description: "The official handbook for FCF Scouts, outlining expectations, responsibilities and standards within the program.",
        filename: "2018-FCF-Scout-Handbook-Final.pdf",
        iconKey: "scoutHandbook",
        available: true,
        accessLevel: "member"
      }
    ]
  },
  {
    section: "JUNIOR FIELD ADVISOR",
    sectionAccessLevel: "restricted_high",
    items: [
      {
        id: "d15",
        title: "Junior Field Advisor Application (2015)",
        description: "Application for youth leaders seeking to serve as Junior Field Advisors, documenting experience and leadership commitment.",
        filename: "8.10-Junior-Field-Advisor-Application-2015.pdf",
        iconKey: "juniorAdvisor",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/applications/8.10%20Junior%20Field%20Advisor%20Application%202015.pdf",
        accessLevel: "restricted_high"
      },
      {
        id: "d16",
        title: "Personal Reference Form (JFA)",
        description: "Reference document used to support applications for Junior Field Advisor positions by providing character insights from mentors or leaders.",
        filename: "8.9-Personal-Reference-Form.pdf",
        iconKey: "referenceForm",
        available: true,
        accessLevel: "restricted_high"
      }
    ]
  },
  {
    section: "OUTFIT JUDGING FORMS",
    sectionAccessLevel: "restricted_high",
    items: [
      {
        id: "d17",
        title: "Colonial Outfit Judging Form",
        description: "Evaluation form used to assess the authenticity and presentation of colonial-era clothing worn in FCF events.",
        filename: "Colonial-OJF.pdf",
        iconKey: "campsiteJudging",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/outfit/Colonial%20OJF.pdf",
        accessLevel: "restricted_high"
      },
      {
        id: "d18",
        title: "Long Hunter Outfit Judging Form",
        description: "Judging criteria for long hunter frontier attire, focusing on historical accuracy and completeness.",
        filename: "Long-Hunter-OJF.pdf",
        iconKey: "campsiteJudging",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/outfit/Long%20Hunter%20OJF.pdf",
        accessLevel: "restricted_high"
      },
      {
        id: "d19",
        title: "Military Outfit Judging Form",
        description: "Scores military-style frontier clothing and equipment based on authenticity and adherence to period standards.",
        filename: "Military-OJF.pdf",
        iconKey: "campsiteJudging",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/outfit/Military%20OJF.pdf",
        accessLevel: "restricted_high"
      },
      {
        id: "d20",
        title: "Mountain Man Outfit Judging Form",
        description: "Assessment form for mountain man era outfits, evaluating the accuracy and detail of garments and gear.",
        filename: "Mountainman-OJF.pdf",
        iconKey: "campsiteJudging",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/outfit/Mountainman%20OJF.pdf",
        accessLevel: "restricted_high"
      },
      {
        id: "d21",
        title: "Professional Outfit Judging Form",
        description: "Used to evaluate specialized or trade-based frontier clothing categories for authenticity and craftsmanship.",
        filename: "Professional-OJF.pdf",
        iconKey: "campsiteJudging",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/outfit/Professional%20OJF.pdf",
        accessLevel: "restricted_high"
      },
      {
        id: "d22",
        title: "Taos Outfit Judging Form",
        description: "Judges Taos-style frontier and Southwestern historical outfits for accuracy and presentation.",
        filename: "Taos-OJF.pdf",
        iconKey: "campsiteJudging",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/outfit/Taos%20OJF.pdf",
        accessLevel: "restricted_high"
      },
      {
        id: "d23",
        title: "Voyager Outfit Judging Form",
        description: "Evaluation form for voyager-era attire, emphasizing French-influenced or Great Lakes voyager clothing.",
        filename: "Voyager-OJF.pdf",
        iconKey: "campsiteJudging",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/outfit/Voyager%20OJF.pdf",
        accessLevel: "restricted_high"
      }
    ]
  },
  {
    section: "MISCELLANEOUS",
    sectionAccessLevel: "restricted_high",
    items: [
      {
        id: "d24",
        title: "Black Powder & Archery Target (2021)",
        description: "Provides printable targets approved for black-powder and archery events, ensuring consistent scoring at FCF competitions.",
        filename: "Black-Powder-Archery-Target-v2021.pdf",
        iconKey: "blackPowderTarget",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/misc/Black%20Powder%20-%20Archery%20Target%20v2021.pdf",
        accessLevel: "restricted_high"
      },
      {
        id: "d25",
        title: "Campsite Judging Form",
        description: "Used to evaluate campsite setup, safety and authenticity during events, scoring participants on presentation and adherence to guidelines.",
        filename: "Campsite-Judging-Form.pdf",
        iconKey: "campsiteJudging",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/misc/Campsite%20Judging%20Form.pdf",
        accessLevel: "restricted_high"
      },
      {
        id: "d26",
        title: "Cooking Competition Score Sheet",
        description: "Official scoring sheet for frontier cooking competitions, documenting criteria such as taste, presentation and technique.",
        filename: "Cooking-Competition-Score-Sheet.pdf",
        iconKey: "cookingScore",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/misc/Cooking%20Competition%20Score%20Sheet.pdf",
        accessLevel: "restricted_high"
      },
      {
        id: "d27",
        title: "Knife & Blackpowder Permission Form",
        description: "Required permission form for youth participation in activities involving knives or black powder, ensuring parental consent and safety.",
        filename: "Knife-and-Blackpowder-Permission-Form.pdf",
        iconKey: "knifePermission",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/misc/Knife%20and%20Blackpowder%20Permission%20Form.pdf",
        accessLevel: "restricted_high"
      },
      {
        id: "d28",
        title: "Frontier Trek Requirements (2024)",
        description: "Materials used for planning, guiding and completing an official Frontier Trek experience, including gear lists and safety guidelines.",
        filename: "Frontier-Trek-Requirements-2024.pdf",
        iconKey: "frontierTrek",
        available: false,
        externalUrl: "https://www.nationalfcf.com/files/trek/Frontier%20Trek%20Requirements%20revised%204%20July%202024.pdf",
        accessLevel: "restricted_high"
      }
    ]
  }
];
