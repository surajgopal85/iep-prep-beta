// lib/generatePack.ts
import { claudeText } from "./llm";
import { loadStateSnippet } from "./stateSnippets";
import {
  fixJsonPrompt,
  normalizePrompt,
  packPrompt,
  PACK_SCHEMA_KEYS_STRING,
} from "./prompts";
import {
  NormalizedSchema,
  PackSchema,
  type Normalized,
  type Pack,
} from "./schema";
import fs from "node:fs/promises";
import path from "node:path";

export type GenerateInput = {
  state: string;
  meetingType: string;
  childAge: number;
  diagnoses: string[];
  currentSupports: string;
  concernsText: string;
};

/** Only dumps in development to avoid leaking sensitive content in prod logs */
async function debugDump(label: string, content: string) {
  if (process.env.NODE_ENV !== "development") return;

  const dir = path.join(process.cwd(), ".debug-llm");
  await fs.mkdir(dir, { recursive: true });

  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const file = path.join(dir, `${ts}_${label}.txt`);
  await fs.writeFile(file, content, "utf-8");

  console.log(
    `[LLM DEBUG] wrote ${label} output to .debug-llm/${path.basename(file)}`
  );
}

function extractFirstJsonObject(text: string): string | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  return text.slice(start, end + 1);
}

function safeJsonParse<T = unknown>(text: string): T | null {
  const extracted = extractFirstJsonObject(text) ?? text;
  try {
    return JSON.parse(extracted) as T;
  } catch {
    const deFenced = extracted
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "");
    try {
      return JSON.parse(deFenced) as T;
    } catch {
      return null;
    }
  }
}

async function parseWithRetry<T>(params: {
  raw: string;
  validate: (obj: unknown) => T;
  debugLabel: string;
  schemaKeys?: string;
}): Promise<T> {
  const { raw, validate, debugLabel, schemaKeys } = params;

  const first = safeJsonParse(raw);
  if (first !== null) {
    try {
      return validate(first);
    } catch {
      console.warn(`[LLM] JSON valid but failed schema for ${debugLabel}`);
    }
  }

  const fixPrompt = fixJsonPrompt(raw, schemaKeys);
  await debugDump(`${debugLabel}_fix_prompt`, JSON.stringify(fixPrompt, null, 2));

  const { text: fixedText } = await claudeText({
    ...fixPrompt,
    maxTokens: 4000,
    temperature: 0.0,
  });

  await debugDump(`${debugLabel}_fixed_raw`, fixedText);

  const second = safeJsonParse(fixedText);
  if (second === null) {
    throw new Error("Model returned invalid JSON twice.");
  }

  return validate(second);
}

export async function generatePack(input: GenerateInput): Promise<{
  normalized: Normalized;
  pack: Pack;
}> {
  const state = input.state.toUpperCase();
  const stateSnippet = await loadStateSnippet(state);
  const stateSnippetJson = JSON.stringify(stateSnippet, null, 2);

  // Step A: Normalize
  const normPrompt = normalizePrompt({ ...input, state });
  await debugDump("normalize_prompt", JSON.stringify(normPrompt, null, 2));

  const { text: normRaw, stopReason: normStop } = await claudeText({
    ...normPrompt,
    maxTokens: 900,
    temperature: 0.0,
  });

  await debugDump("normalize_raw", normRaw);
  if (normStop) await debugDump("normalize_stop_reason", String(normStop));

  const normalized = await parseWithRetry<Normalized>({
    raw: normRaw,
    validate: (obj) => NormalizedSchema.parse(obj),
    debugLabel: "normalize",
  });

  // Step B: Pack
  const packP = packPrompt({
    ...input,
    state,
    normalizedJson: JSON.stringify(normalized, null, 2),
    stateSnippetJson,
  });

  await debugDump("pack_prompt", JSON.stringify(packP, null, 2));

  const { text: packRaw, stopReason: packStop } = await claudeText({
    ...packP,
    maxTokens: 4500,
    temperature: 0.2,
  });

  await debugDump("pack_raw", packRaw);
  if (packStop) await debugDump("pack_stop_reason", String(packStop));

  const pack = await parseWithRetry<Pack>({
    raw: packRaw,
    validate: (obj) => PackSchema.parse(obj),
    debugLabel: "pack",
    schemaKeys: PACK_SCHEMA_KEYS_STRING,
  });

  return { normalized, pack };
}
