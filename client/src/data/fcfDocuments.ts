
export interface DocItem {
  id: string;
  title: string;
  description: string;
  url: string;
  iconKey: string;
}

export interface DocSection {
  section: string;
  items: DocItem[];
}

export const FCF_DOCUMENTS: DocSection[] = [
  {
    section: "APPLICATIONS",
    items: [
      {
        id: "d1",
        title: "Application for Membership (2020)",
        description: "For people interested in joining the Frontiersmen Camping Fellowship, this form gathers personal and church-related details to start the membership process.",
        url: "https://img1.wsimg.com/blobby/go/fb3616bd-6e56-43b9-a05e-88dc73ad454a/downloads/8.2%20Application%20for%20Membership-2020.pdf",
        iconKey: "membership"
      },
      {
        id: "d2",
        title: "Application for Buckskin (2020)",
        description: "Members who have completed Frontiersman requirements use this application to document skills and service as they pursue Buckskin status.",
        url: "https://img1.wsimg.com/blobby/go/fb3616bd-6e56-43b9-a05e-88dc73ad454a/downloads/8.3%20Application%20for%20Buckskin-2020.pdf",
        iconKey: "buckskinApp"
      },
      {
        id: "d3",
        title: "Application for Wilderness (2020)",
        description: "Designed for Buckskin Frontiersmen seeking the highest level of advancement, this application verifies completion of previous requirements and significant leadership experience.",
        url: "https://img1.wsimg.com/blobby/go/fb3616bd-6e56-43b9-a05e-88dc73ad454a/downloads/8.4%20Application%20for%20Wilderness-2020.pdf",
        iconKey: "wildernessApp"
      },
      {
        id: "d4",
        title: "Trappers Brigade Application (2017)",
        description: "Records a member’s participation and advancement within the Trappers Brigade program, including service hours and leadership roles.",
        url: "https://img1.wsimg.com/blobby/go/fb3616bd-6e56-43b9-a05e-88dc73ad454a/downloads/8.11%20Trappers%20Brigade%20Application-2017.pdf",
        iconKey: "trappers"
      },
      {
        id: "d5",
        title: "Outstanding Service Award Application",
        description: "Used to nominate a member who has provided notable service within FCF at the chapter, district, or national level.",
        url: "https://www.nationalfcf.com/files/applications/FCF%20Outstanding%20Service%20Award%20Application.pdf",
        iconKey: "serviceAward"
      },
      {
        id: "d6",
        title: "Flame of Honor Application",
        description: "The official nomination form for FCF’s highest recognition, acknowledging extraordinary leadership, mentorship, and selfless service.",
        url: "https://www.nationalfcf.com/files/applications/Flame%20of%20Honor%20Application.pdf",
        iconKey: "flameHonor"
      },
      {
        id: "d7",
        title: "Flame of Honor Policies & Procedures",
        description: "Explains eligibility requirements, nomination steps, and approval guidelines for the Flame of Honor award.",
        url: "https://www.nationalfcf.com/files/applications/7.4%20Flame%20of%20Honor%20Policies%20and%20Procedures.pdf",
        iconKey: "flamePolicies"
      }
    ]
  },
  {
    section: "WORKBOOKS",
    items: [
      {
        id: "d8",
        title: "Frontiersmen Workbook (2023)",
        description: "A guide for new members outlining core skills, activities and foundational requirements for achieving the Frontiersman rank.",
        url: "https://ntxrr.org/Documents/2024/FCF/Frontiersmen-Workbook-2023.pdf",
        iconKey: "frontiersmenWb"
      },
      {
        id: "d9",
        title: "Buckskin Workbook (2017)",
        description: "Provides structured lessons and record-keeping for members working toward Buckskin advancement, emphasizing skills and service.",
        url: "https://www.fcfminnesota.com/s/Buckskin-Workbook-2017.pdf",
        iconKey: "buckskinWb"
      },
      {
        id: "d10",
        title: "Wilderness Workbook (2017)",
        description: "An advanced workbook focusing on leadership development, mentorship responsibilities and in-depth frontier skills needed for Wilderness status.",
        url: "https://www.fcfminnesota.com/s/Wilderness-Workbook-2017.pdf",
        iconKey: "wildernessWb"
      },
      {
        id: "d11",
        title: "FCF Mentor’s Guide",
        description: "Offers guidance and resources for experienced members who mentor others through their FCF journey and advancement.",
        url: "https://www.fcfminnesota.com/s/FCF-Mentors-Guide.pdf",
        iconKey: "mentorsGuide"
      }
    ]
  },
  {
    section: "SCOUT INFO",
    items: [
      {
        id: "d12",
        title: "Scout Application & Testing Packet (March 2017)",
        description: "Contains the application and testing materials required for scouts aiming to achieve FCF Scout recognition, including written and practical evaluations.",
        url: "https://ntxrr.org/Documents/2024/FCF/Scout-Application-and-Testing-Packet-March-2017.pdf",
        iconKey: "scoutPacket"
      },
      {
        id: "d13",
        title: "Personal Reference Form",
        description: "A standard form for references to provide character and leadership assessments for applicants pursuing advancement or leadership roles.",
        url: "https://tnrangers.org/wp-content/uploads/2021/11/8.9_personal_reference_form.pdf",
        iconKey: "referenceForm"
      },
      {
        id: "d14",
        title: "FCF Scout Handbook (2018)",
        description: "The official handbook for FCF Scouts, outlining expectations, responsibilities and standards within the program.",
        url: "https://ntxrr.org/Documents/2024/FCF/2018-FCF-Scout-Handbook-Final-1.pdf",
        iconKey: "scoutHandbook"
      }
    ]
  },
  {
    section: "JUNIOR FIELD ADVISOR",
    items: [
      {
        id: "d15",
        title: "Junior Field Advisor Application (2015)",
        description: "Application for youth leaders seeking to serve as Junior Field Advisors, documenting experience and leadership commitment.",
        url: "https://www.nationalfcf.com/files/jfa/8.10%20Junior%20Field%20Advisor%20Application%202015.pdf",
        iconKey: "juniorAdvisor"
      },
      {
        id: "d16",
        title: "Personal Reference Form",
        description: "Reference document used to support applications for Junior Field Advisor positions by providing character insights from mentors or leaders.",
        url: "https://tnrangers.org/wp-content/uploads/2021/11/8.9_personal_reference_form.pdf",
        iconKey: "referenceForm"
      }
    ]
  },
  {
    section: "OUTFIT JUDGING FORMS",
    items: [
      {
        id: "d17",
        title: "Colonial Outfit Judging Form",
        description: "Evaluation form used to assess the authenticity and presentation of colonial-era clothing worn in FCF events.",
        url: "https://www.nationalfcf.com/files/outfit-judging/Colonial%20OJF.pdf",
        iconKey: "campsiteJudging"
      },
      {
        id: "d18",
        title: "Long Hunter Outfit Judging Form",
        description: "Judging criteria for long hunter frontier attire, focusing on historical accuracy and completeness.",
        url: "https://www.nationalfcf.com/files/outfit-judging/Long%20Hunter%20OJF.pdf",
        iconKey: "campsiteJudging"
      },
      {
        id: "d19",
        title: "Military Outfit Judging Form",
        description: "Scores military-style frontier clothing and equipment based on authenticity and adherence to period standards.",
        url: "https://www.nationalfcf.com/files/outfit-judging/Military%20OJF.pdf",
        iconKey: "campsiteJudging"
      },
      {
        id: "d20",
        title: "Mountain Man Outfit Judging Form",
        description: "Assessment form for mountain man era outfits, evaluating the accuracy and detail of garments and gear.",
        url: "https://www.nationalfcf.com/files/outfit-judging/Mountainman%20OJF.pdf",
        iconKey: "campsiteJudging"
      },
      {
        id: "d21",
        title: "Professional Outfit Judging Form",
        description: "Used to evaluate specialized or trade-based frontier clothing categories for authenticity and craftsmanship.",
        url: "https://www.nationalfcf.com/files/outfit-judging/Professional%20OJF.pdf",
        iconKey: "campsiteJudging"
      },
      {
        id: "d22",
        title: "Taos Outfit Judging Form",
        description: "Judges Taos-style frontier and Southwestern historical outfits for accuracy and presentation.",
        url: "https://www.nationalfcf.com/files/outfit-judging/Taos%20OJF.pdf",
        iconKey: "campsiteJudging"
      },
      {
        id: "d23",
        title: "Voyager Outfit Judging Form",
        description: "Evaluation form for voyager-era attire, emphasizing French-influenced or Great Lakes voyager clothing.",
        url: "https://www.nationalfcf.com/files/outfit-judging/Voyager%20OJF.pdf",
        iconKey: "campsiteJudging"
      }
    ]
  },
  {
    section: "MISCELLANEOUS",
    items: [
      {
        id: "d24",
        title: "Black Powder & Archery Target (2021)",
        description: "Provides printable targets approved for black-powder and archery events, ensuring consistent scoring at FCF competitions.",
        url: "https://www.nationalfcf.com/files/misc/Black%20Powder%20-%20Archery%20Target%20v2021.pdf",
        iconKey: "blackPowderTarget"
      },
      {
        id: "d25",
        title: "Campsite Judging Form",
        description: "Used to evaluate campsite setup, safety and authenticity during events, scoring participants on presentation and adherence to guidelines.",
        url: "https://www.nationalfcf.com/files/misc/Campsite%20Judging%20Form.pdf",
        iconKey: "campsiteJudging"
      },
      {
        id: "d26",
        title: "Cooking Competition Score Sheet",
        description: "Official scoring sheet for frontier cooking competitions, documenting criteria such as taste, presentation and technique.",
        url: "https://www.nationalfcf.com/files/misc/Cooking%20Competition%20Score%20Sheet.pdf",
        iconKey: "cookingScore"
      },
      {
        id: "d27",
        title: "Knife & Blackpowder Permission Form",
        description: "Required permission form for youth participation in activities involving knives or black powder, ensuring parental consent and safety.",
        url: "https://www.nationalfcf.com/files/misc/Knife%20and%20Blackpowder%20Permission%20Form.pdf",
        iconKey: "knifePermission"
      },
      {
        id: "d28",
        title: "Frontier Trek Documents",
        description: "Materials used for planning, guiding and completing an official Frontier Trek experience, including gear lists and safety guidelines.",
        url: "https://www.nationalfcf.com/files/trek/Frontier%20Trek%20Requirements%20revised%204%20July%202024.pdf",
        iconKey: "frontierTrek"
      }
    ]
  }
];
