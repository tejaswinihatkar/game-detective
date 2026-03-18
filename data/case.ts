// case.ts - Seeded case data for "The Ashcroft Gallery Theft"

export interface CaseData {
  id: string;
  title: string;
  summary: string;
  location: string;
  date: string;
  victim: string;
  crime: string;
  suspects: Array<{
    id: string;
    name: string;
    role: string;
    personality: string;
    motive: string;
    alibi: string;
    hiddenSecret: string;
    truthTopics: string[];
    lieTopics: string[];
    baselineStress: number;
    suspicionScore: number;
    isGuilty: boolean;
  }>;
  evidence: Array<{
    id: string;
    title: string;
    description: string;
    significance: string;
  }>;
  contradictions: Array<{
    id: string;
    description: string;
    relatedEvidence: string[];
  }>;
}

export const ashcroftGalleryCase: CaseData = {
  id: "case-ashcroft-2024",
  title: "The Ashcroft Gallery Theft",
  summary:
    "The priceless 'Emerald Serpent' necklace was stolen from the Ashcroft Gallery during a gala event on October 15, 2024. Security systems were bypassed in a sophisticated manner, and only three people had both motive and opportunity. The case remains unsolved pending detective investigation.",
  location: "Ashcroft Gallery, Downtown",
  date: "October 15, 2024",
  victim: "Vincent Ashcroft",
  crime: "Theft of 'Emerald Serpent' necklace (valued at $2.5M)",
  suspects: [
    {
      id: "suspect-1",
      name: "Elena Vance",
      role: "Gallery Curator",
      personality: "Perfectionist, detail-oriented, easily stressed, works long hours",
      motive: "Fired last week after dispute over security budget cuts, claiming she was 'scapegoated'",
      alibi: "I was cataloging inventory in the back office from 7:00-9:00 PM. Security logs should verify.",
      hiddenSecret: "She actually stole the necklace for a rival collector, planning to sell it to pay off debts",
      truthTopics: [
        "inventory procedures",
        "gallery security protocols",
        "inventory logs",
        "recent security upgrades",
      ],
      lieTopics: [
        "her exact movements that night",
        "the night of the theft timeline",
        "access to restricted areas",
        "why security logs show no entry",
      ],
      baselineStress: 45,
      suspicionScore: 20,
      isGuilty: false,
    },
    {
      id: "suspect-2",
      name: "Marcus Rook",
      role: "Security Consultant",
      personality: "Smooth talker, overly helpful, charming but evasive, habitually looks at his watch",
      motive: "Had $15,000 in unpaid gambling debts and was paid $5,000 to disable cameras during the theft",
      alibi: "I was meeting with a client at the downtown café from 6:30-8:30 PM. Receipts confirm.",
      hiddenSecret: "He was paid by Dr. Thorne to disable the security cameras during the theft window",
      truthTopics: [
        "security systems architecture",
        "camera maintenance schedules",
        "public appearance habits",
        "café coffee preferences",
      ],
      lieTopics: [
        "his exact whereabouts",
        "payment details",
        "cameradisable schedules",
        "third-party contractors",
      ],
      baselineStress: 55,
      suspicionScore: 35,
      isGuilty: false,
    },
    {
      id: "suspect-3",
      name: "Dr. Aris Thorne",
      role: "Art Appraiser",
      personality: "Academic, precise, intellectual, speaks formally, carries expensive leather portfolio",
      motive: "Commissioned the theft to acquire the necklace for his private collection without attribution",
      alibi: "I was at the university library researching 19th-century sculptures from 6:00-10:00 PM.",
      hiddenSecret: "He hired Marcus to disable cameras and arranged for Elena to steal it, planning to receive it afterward",
      truthTopics: [
        "art history methodology",
        "valuation methods",
        "academic research protocols",
        "sculpture preservation",
      ],
      lieTopics: [
        "his research schedule",
        "financial transactions",
        "contact with security consultants",
        "actual location that night",
      ],
      baselineStress: 25,
      suspicionScore: 10,
      isGuilty: true,
    },
  ],
  evidence: [
    {
      id: "evidence-1",
      title: "Security Camera Malfunction",
      description:
        "Cameras near the gallery office were offline during the theft window (7:15-8:45 PM). System logs show manual override.",
      significance:
        "Only someone with security knowledge could have disabled them. Points to Marcus or Elena.",
    },
    {
      id: "evidence-2",
      title: "Size 12 Boot Prints",
      description:
        "Distinctive boot prints found near the service entrance. Prints match a brand MarcusConsulting uses for security staff.",
      significance:
        "Links Marcus Rook to the scene. Boot size is uncommon - matches Marcus's known size.",
    },
    {
      id: "evidence-3",
      title: "Financial Records",
      description:
        "Elena received her final paycheck; Marcus has bank transfers from unknown source of $5,000; Dr. Thorne has unexplained cash deposits.",
      significance:
        "All three have financial motive. Marcus's payment matches the known value of the theft payout.",
    },
    {
      id: "evidence-4",
      title: "Library Log Entry",
      description:
        "Dr. Thorne's library access shows entry at 6:15 PM but exit logged at 9:45 PM. No study materials checked out.",
      significance:
        "Incomplete alibi for Dr. Thorne. Could have left earlier to coordinate the theft.",
    },
    {
      id: "evidence-5",
      title: "Anonymous Tip",
      description:
        "Caller reported seeing a security consultant near the gallery between 7:00-7:30 PM. Call came from public payphone.",
      significance:
        "Corroborates Marcus's presence near the scene despite his café alibi.",
    },
  ],
  contradictions: [
    {
      id: "contradiction-1",
      description:
        "Elena claims she was in the back office the entire time, but security logs show no entry recorded.",
      relatedEvidence: ["evidence-1"],
    },
    {
      id: "contradiction-2",
      description:
        "Marcus claims he was at the café from 6:30-8:30, but customer surveillance shows him leaving at 7:10 PM.",
      relatedEvidence: ["evidence-2", "evidence-5"],
    },
    {
      id: "contradiction-3",
      description:
        "Dr. Thorne claims he was at the library until 10:00 PM, but library camera shows him leaving at 8:25 PM.",
      relatedEvidence: ["evidence-4"],
    },
  ],
};

// Export helper functions
export const getCaseById = (caseId: string): CaseData | undefined => {
  if (caseId === "case-ashcroft-2024") {
    return ashcroftGalleryCase;
  }
  return undefined;
};

export const getAllCases = (): CaseData[] => {
  return [ashcroftGalleryCase];
};
