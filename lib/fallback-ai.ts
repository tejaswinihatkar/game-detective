// fallback-ai.ts - Generic fallback AI responses for when Groq is unavailable
// Works with any dynamically generated case, not just the Ashcroft case

import type { Emotion, Stance, Truthfulness, AIResponse } from "./types";

interface SuspectContext {
  name: string;
  role: string;
  alibi: string;
  motive: string;
  personality: string;
}

// Generic response templates that use suspect context
function getReply(
  topic: string,
  stressLevel: "low" | "mid" | "high",
  isGuilty: boolean,
  ctx: SuspectContext
): string {
  const templates: Record<string, Record<string, string[]>> = {
    timeline: {
      low: [
        `I've already told you where I was. ${ctx.alibi}. Check the records if you don't believe me.`,
        `My schedule that day was perfectly normal. ${ctx.alibi}.`,
      ],
      mid: [
        `The timing is... well, I was there. Most of the time, anyway. ${ctx.alibi}.`,
        `I may have the exact times slightly off, but I was where I said I was.`,
      ],
      high: isGuilty
        ? [
          `Alright, maybe my timeline doesn't add up perfectly. But that doesn't mean I did it!`,
          `The records might show I left earlier than I said. But I went straight home!`,
        ]
        : [
          `I've told you everything about my whereabouts! Why won't you believe me?`,
          `Fine! My timeline isn't perfect. I was stressed. But I'm not the one you're looking for.`,
        ],
    },
    victim: {
      low: [
        `As a ${ctx.role}, I had a professional relationship with them. Nothing unusual.`,
        `We had a normal working relationship. I respected them.`,
      ],
      mid: [
        `We had some disagreements, sure. But nothing that would lead to... this.`,
        `Our relationship was complicated. There were tensions, I won't deny it.`,
      ],
      high: isGuilty
        ? [
          `Yes, we had problems! But plenty of people had issues with them. That doesn't make me guilty!`,
          `They wronged me, yes. But I'm not the kind of person who would... I mean, I didn't do this.`,
        ]
        : [
          `I had nothing against them! Why are you pushing this?`,
          `Whatever you think you know about our relationship, you're wrong about me.`,
        ],
    },
    motive: {
      low: [
        `As a ${ctx.role}, I had no reason to do this. My position was stable.`,
        `I don't see why I would jeopardize everything I've built.`,
      ],
      mid: [
        `Sure, I had reasons to be unhappy. But that's a far cry from what you're suggesting.`,
        `Money has been tight, I'll admit. But I earn it honestly.`,
      ],
      high: isGuilty
        ? [
          `Fine! Yes, I had reason to! But wanting something isn't the same as doing it... is it?`,
          `${ctx.motive}... but that doesn't prove anything! Lots of people had motive.`,
        ]
        : [
          `I'm tired of being suspected! ${ctx.motive} — that doesn't make me a criminal!`,
          `Everyone has motives for something. That doesn't mean I acted on it!`,
        ],
    },
    pressure: {
      low: [
        `I've done nothing wrong, detective. Ask your questions.`,
        `You're barking up the wrong tree. I'm cooperating fully.`,
      ],
      mid: [
        `I... I need a moment. This is very stressful for someone in my position.`,
        `Look, I know how this looks, but I'm telling you the truth.`,
      ],
      high: isGuilty
        ? [
          `I... I may have been involved in something. But it's not what you think!`,
          `Stop pushing! I— there are things I can't tell you. Not yet.`,
        ]
        : [
          `I've had enough of this! I want my lawyer if you're going to keep accusing me!`,
          `This is harassment! I've told you everything I know!`,
        ],
    },
    evidence: {
      low: [
        `That evidence has nothing to do with me. I'm sure there's a simple explanation.`,
        `Interesting find, but I fail to see how it connects to me.`,
      ],
      mid: [
        `Where did you find that? I... I can explain if you give me a moment.`,
        `That's... circumstantial at best. You're reaching, detective.`,
      ],
      high: isGuilty
        ? [
          `How did you find that? That was supposed to be... I mean, that proves nothing!`,
          `That evidence is misleading! Someone must have planted it!`,
        ]
        : [
          `That doesn't prove anything! Someone could have planted it!`,
          `I don't know how that got there. I'm being set up!`,
        ],
    },
    default: {
      low: [
        `I have nothing to hide. What else do you need to know?`,
        `I'm happy to cooperate. Ask me anything.`,
      ],
      mid: [
        `Can we hurry this along? I have things to attend to.`,
        `Is there a point to these questions, detective?`,
      ],
      high: isGuilty
        ? [
          `I've made mistakes, but you can't prove anything concrete.`,
          `I've said too much already...`,
        ]
        : [
          `I've told you everything I know! How many times do I have to say it?`,
          `This is going in circles. I'm innocent and you know it.`,
        ],
    },
  };

  const topicTemplates = templates[topic] || templates["default"];
  const levelTemplates = topicTemplates[stressLevel] || topicTemplates["low"];
  // Pick deterministically based on name hash
  const hash = ctx.name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return levelTemplates[hash % levelTemplates.length];
}

// Contradiction templates (generic, not case-specific)
const contradictionTemplates = [
  { id: "contradiction-timeline", note: "Suspect's stated timeline doesn't match evidence records" },
  { id: "contradiction-alibi", note: "Alibi details changed between interrogation sessions" },
  { id: "contradiction-financial", note: "Financial records contradict suspect's claims" },
  { id: "contradiction-witness", note: "Suspect's account conflicts with witness testimony" },
  { id: "contradiction-evidence", note: "Physical evidence places suspect at a location they denied visiting" },
];

// Clue templates (generic, not case-specific)
const clueTemplates = [
  { id: "clue-access", title: "Unusual Access Pattern", description: "Records show unusual activity during the crime window." },
  { id: "clue-financial", title: "Hidden Transaction", description: "A suspicious financial transaction was discovered around the time of the crime." },
  { id: "clue-witness", title: "Witness Account", description: "Someone noticed unusual behavior near the scene." },
  { id: "clue-phone", title: "Communication Records", description: "Records show communication between suspects around the time of the crime." },
  { id: "clue-motive", title: "Hidden Documents", description: "Documents reveal a previously unknown connection to the crime." },
];

function getStressLevel(stress: number): "low" | "mid" | "high" {
  if (stress < 40) return "low";
  if (stress < 70) return "mid";
  return "high";
}

function getReactionTopic(actionType: string, content: string): string {
  const lower = content.toLowerCase();
  if (actionType === "present_evidence") return "evidence";
  if (actionType === "pressure") return "pressure";
  if (lower.includes("timeline") || lower.includes("time") || lower.includes("where") || lower.includes("when")) return "timeline";
  if (lower.includes("victim") || lower.includes("relationship") || lower.includes("knew")) return "victim";
  if (lower.includes("motive") || lower.includes("why") || lower.includes("reason") || lower.includes("money")) return "motive";
  return "default";
}

export function generateFallbackResponse(
  actionType: string,
  content: string,
  currentStress: number,
  isGuilty: boolean,
  evidencePresented: boolean,
  turnNumber: number,
  suspectContext?: SuspectContext,
): AIResponse {
  const ctx: SuspectContext = suspectContext || {
    name: "Suspect",
    role: "Person of Interest",
    alibi: "I was elsewhere at the time",
    motive: "I had no reason to do this",
    personality: "Reserved",
  };

  const topic = getReactionTopic(actionType, content);
  const stressLevel = getStressLevel(currentStress);
  const replyText = getReply(topic, stressLevel, isGuilty, ctx);

  // Determine emotional state
  let emotion: Emotion = "calm";
  let stance: Stance = "cooperative";
  let truthfulness: Truthfulness = "truth";

  if (currentStress < 30) {
    emotion = "calm";
    stance = "cooperative";
    truthfulness = isGuilty ? "partial_truth" : "truth";
  } else if (currentStress < 50) {
    emotion = "guarded";
    stance = isGuilty ? "evasive" : "cooperative";
    truthfulness = isGuilty ? "lie" : "truth";
  } else if (currentStress < 70) {
    emotion = "nervous";
    stance = isGuilty ? "lying" : "defensive";
    truthfulness = "partial_truth";
  } else if (currentStress < 90) {
    emotion = "angry";
    stance = "defensive";
    truthfulness = isGuilty ? "lie" : "partial_truth";
  } else {
    emotion = "shaken";
    stance = isGuilty ? "confessing" : "defensive";
    truthfulness = isGuilty ? "partial_truth" : "truth";
  }

  if (actionType === "pressure") {
    emotion = currentStress > 60 ? "angry" : "nervous";
    stance = isGuilty ? "defensive" : "evasive";
  }
  if (evidencePresented) {
    emotion = currentStress > 50 ? "shaken" : "nervous";
    stance = isGuilty ? "lying" : "defensive";
  }

  // Contradiction logic
  let contradictionFound = false;
  let contradictionId: string | null = null;
  let contradictionNote = "";

  const shouldFindContradiction =
    (isGuilty && currentStress >= 55 && actionType === "pressure") ||
    (isGuilty && evidencePresented && currentStress >= 45) ||
    (turnNumber >= 5 && actionType === "present_evidence" && currentStress >= 40);

  if (shouldFindContradiction) {
    const templateIndex = Math.min(turnNumber % contradictionTemplates.length, contradictionTemplates.length - 1);
    const template = contradictionTemplates[templateIndex];
    contradictionFound = true;
    contradictionId = template.id;
    contradictionNote = template.note;
  }

  // Clue unlock logic
  let newClueUnlocked: AIResponse["new_clue_unlocked"] = null;

  const shouldUnlockClue =
    (turnNumber >= 2 && evidencePresented) ||
    (turnNumber >= 3 && actionType === "quick_action") ||
    (turnNumber >= 4 && currentStress >= 50);

  if (shouldUnlockClue) {
    const clueIndex = Math.min(turnNumber % clueTemplates.length, clueTemplates.length - 1);
    newClueUnlocked = clueTemplates[clueIndex];
  }

  // Calculate stat changes
  let stressChange = 2;
  let suspicionChange = 0;

  if (actionType === "pressure") {
    stressChange = 8;
    suspicionChange = isGuilty ? 4 : 1;
  } else if (actionType === "present_evidence" || evidencePresented) {
    stressChange = 10;
    suspicionChange = isGuilty ? 5 : 2;
  } else if (actionType === "quick_action") {
    stressChange = 3;
    suspicionChange = 1;
  }

  if (isGuilty) {
    stressChange = Math.min(stressChange + 3, 18);
    suspicionChange = Math.max(suspicionChange, 3);
  }

  if (currentStress >= 80) {
    stressChange = Math.max(1, Math.floor(stressChange / 2));
  }

  const caseUpdateNote = `Suspect responded with ${emotion} demeanor. ${contradictionFound ? "A contradiction was detected!" : ""} ${newClueUnlocked ? `New clue unlocked: ${newClueUnlocked.title}` : ""}`.trim();

  return {
    suspect_reply: replyText,
    emotion,
    stance,
    truthfulness,
    contradiction_found: contradictionFound,
    contradiction_id: contradictionId,
    contradiction_note: contradictionNote,
    new_clue_unlocked: newClueUnlocked,
    relationship_change: 0,
    stress_change: stressChange,
    suspicion_change: suspicionChange,
    case_update_note: caseUpdateNote,
    suggested_next_actions: [
      "Ask about their relationship with the victim",
      "Inquire about their alibi details",
      "Request timeline specifics",
      "Present evidence",
    ],
  };
}
