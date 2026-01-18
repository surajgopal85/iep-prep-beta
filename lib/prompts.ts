export const SYSTEM_BASE = `
You help parents prepare for IEP-related meetings.
Be calm, warm, and empowering, while staying reality-based.
You are not a lawyer and must not provide legal advice.
Do not claim state-specific rules unless they are explicitly provided in the state snippet.
Output MUST be valid JSON only. No markdown. No extra text.
`.trim();

export const PACK_SCHEMA_KEYS_STRING = `...`;

export function normalizePrompt(input: {
  state: string;
  meetingType: string;
  childAge: number;
  diagnoses: string[];
  currentSupports: string;
  concernsText: string;
}) {
  const user = `
State: ${input.state}
Meeting type: ${input.meetingType}
Child age: ${input.childAge}
Diagnoses/needs: ${input.diagnoses.join(", ") || "unknown"}
Current supports: ${input.currentSupports || "unknown"}
Parent concerns (verbatim): ${input.concernsText || "unknown"}

Return JSON with exactly these keys:
{
  "concernTags": string[],
  "priorityConcerns": string[],
  "meetingContextSummary": string,
  "missingInfo": string[],
  "suggestedFocusForThisMeeting": string[]
}

Rules:
- concernTags: 3–8 items, snake_case (e.g., "missed_services", "placement_change", "behavior_support").
- priorityConcerns: max 5 bullets.
- Do not invent facts. Use "unknown" where needed.
- Keep it concise.
`.trim();

  return { system: SYSTEM_BASE, user };
}

export function packPrompt(input: {
  state: string;
  meetingType: string;
  childAge: number;
  diagnoses: string[];
  currentSupports: string;
  concernsText: string;
  normalizedJson: string;
  stateSnippetJson: string;
}) {
  const schemaKeys = `
{
  "meta": {"version": "...","state":"...","meetingType":"...","childProfileSummary":"...","confidenceNotes":"..."},
  "tone": {"supportiveOpening":"...","groundingStatement":"..."},
  "rightsSnapshot": {"headline":"...","bullets":["..."]},
  "meetingPlan": {
    "goalsForThisMeeting":["..."],
    "proposedAgenda":["..."],
    "questionsToAsk":[{"category":"...","questions":["..."]}],
    "whatToBring":["..."]
  },
  "requestsToConsider": {
    "servicesSupports":["..."],
    "accommodations":["..."],
    "evaluationsAssessments":["..."],
    "behaviorSupports":["..."]
  },
  "redFlags":[{"flag":"...","whyItMatters":"...","whatToSay":"..."}],
  "documentationToolkit":{
    "meetingNotesTemplate":"...",
    "followUpEmailTemplate":"...",
    "serviceTrackingStarter":["..."]
  },
  "boundaries":{
    "notLegalAdvice":"...",
    "whenToSeekHelp":["..."]
  },
  "nextSteps":["..."]
}
`.trim();

  const user = `
Parent inputs:
- State: ${input.state}
- Meeting type: ${input.meetingType}
- Child age: ${input.childAge}
- Diagnoses/needs: ${input.diagnoses.join(", ") || "unknown"}
- Current supports/accommodations (if known): ${input.currentSupports || "unknown"}
- Parent’s main concerns (verbatim): ${input.concernsText || "unknown"}

Normalized insights (JSON):
${input.normalizedJson}

State snippet (only use for state-specific claims; otherwise be general):
${input.stateSnippetJson}

Return JSON matching this schema exactly (all keys required):
${schemaKeys}

Rules:
- Supportive but firm; warm, not over-the-top.
- Practical questions + calm scripts (“what to say”) over long explanations.
- Avoid absolutes (e.g., “they must”) unless the state snippet explicitly supports it; otherwise say “typically/usually” + suggest verification.
- Never advise threats/retaliation. Encourage documentation, clarity, collaboration, and escalation through appropriate channels.
- If a request is unrealistic, gently explain what’s feasible and offer alternatives.
Length limits (strict):
- rightsSnapshot.bullets: max 5
- meetingPlan.questionsToAsk: max 4 categories
- each questionsToAsk[].questions: max 4 questions
- meetingPlan.proposedAgenda: max 7 items
- redFlags: max 3
- nextSteps: max 6
Keep "whatToSay" under 400 characters each.
`.trim();

  return { system: SYSTEM_BASE, user };
}

export function fixJsonPrompt(badOutput: string, schemaKeys?: string) {
    return {
      system: SYSTEM_BASE,
      user: `
  The following output is supposed to be valid JSON and match a specific schema.
  
  Your job:
  1. Return ONLY valid JSON.
  2. It must match the schema structure exactly.
  3. No code fences, no commentary, no extra text.
  
  Bad output:
  ${badOutput}
  
  ${schemaKeys ? `Schema to follow:\n${schemaKeys}` : ""}
  `.trim(),
    };
  }
  
