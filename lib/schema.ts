import { z } from "zod";

export const NormalizedSchema = z.object({
  concernTags: z.array(z.string()).min(1).max(12),
  priorityConcerns: z.array(z.string()).min(1).max(8),
  meetingContextSummary: z.string(),
  missingInfo: z.array(z.string()).max(12),
  suggestedFocusForThisMeeting: z.array(z.string()).max(10),
});

export type Normalized = z.infer<typeof NormalizedSchema>;

export const PackSchema = z.object({
  meta: z.object({
    version: z.string(),
    state: z.string(),
    meetingType: z.string(),
    childProfileSummary: z.string(),
    confidenceNotes: z.string(),
  }),
  tone: z.object({
    supportiveOpening: z.string(),
    groundingStatement: z.string(),
  }),
  rightsSnapshot: z.object({
    headline: z.string(),
    bullets: z.array(z.string()),
  }),
  meetingPlan: z.object({
    goalsForThisMeeting: z.array(z.string()),
    proposedAgenda: z.array(z.string()),
    questionsToAsk: z.array(
      z.object({
        category: z.string(),
        questions: z.array(z.string()),
      })
    ),
    whatToBring: z.array(z.string()),
  }),
  requestsToConsider: z.object({
    servicesSupports: z.array(z.string()),
    accommodations: z.array(z.string()),
    evaluationsAssessments: z.array(z.string()),
    behaviorSupports: z.array(z.string()),
  }),
  redFlags: z.array(
    z.object({
      flag: z.string(),
      whyItMatters: z.string(),
      whatToSay: z.string(),
    })
  ),
  documentationToolkit: z.object({
    meetingNotesTemplate: z.string(),
    followUpEmailTemplate: z.string(),
    serviceTrackingStarter: z.array(z.string()),
  }),
  boundaries: z.object({
    notLegalAdvice: z.string(),
    whenToSeekHelp: z.array(z.string()),
  }),
  nextSteps: z.array(z.string()),
});

export type Pack = z.infer<typeof PackSchema>;
