import fs from "node:fs/promises";
import path from "node:path";

export type StateSnippet = {
  state: string;
  rightsBasics: string[];
  verifyWhere: string[];
  specialNotes: string[];
};

export async function loadStateSnippet(state: string): Promise<StateSnippet> {
  const safe = state.toUpperCase().replace(/[^A-Z]/g, "");
  const filePath = path.join(process.cwd(), "data", "states", `${safe}.json`);

  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as StateSnippet;
  } catch {
    // Fallback: intentionally minimal, avoids state-specific claims
    return {
      state: safe || "UNKNOWN",
      rightsBasics: [
        "IEPs and special education services are generally governed by IDEA and related regulations; specifics vary by state and district.",
        "Parents can typically request clarification in writing and ask the team to document decisions and reasons."
      ],
      verifyWhere: [
        "Your state Department of Education special education page",
        "Your state's Parent Training and Information Center (PTI)",
        "Wrightslaw (general IDEA/IEP information)"
      ],
      specialNotes: [
        "For state-specific timelines, recording rules, or dispute procedures, verify with official state/district guidance or a qualified advocate/attorney."
      ]
    };
  }
}
