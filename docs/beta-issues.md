# Beta Issues / Architecture Weakness Log

Purpose:
- Capture failures, root causes, and hardening steps.
- Keep LLM + infra lessons visible during beta.
- Turn each issue into a test + guardrail.

---

## 2026-01-18 — Anthropic Billing Separation (Claude Max vs API)

**Symptom**
- API calls returned: "Your credit balance is too low to access the Anthropic API…"

**Root Cause**
- Claude Max (chat + Claude Code) is billed separately from Anthropic API usage.
- API requires prepaid credits even if user has Max.

**Fix**
- Purchase API credits in Anthropic console.
- Add note to onboarding/runbook.

**Prevent**
- Add startup health check endpoint `/api/health` that verifies API key + a cheap model call.
- Document billing separation in README.

---

## 2026-01-18 — Model Name Not Found (404)

**Symptom**
- 404 not_found_error for model `claude-3-5-sonnet-20240620`.

**Root Cause**
- Model IDs are not stable; account/region may not have that exact version string.

**Fix**
- Switch to supported alias-style model name (e.g., Sonnet/Haiku current IDs).

**Prevent**
- Put model name in env var: `ANTHROPIC_MODEL=...`
- Add a “model availability” checklist step in setup docs.

---

## 2026-01-18 — Invalid JSON Twice (Actually Output Truncation)

**Symptom**
- Error: "Model returned invalid JSON twice."
- Raw output showed JSON cut off mid-string (missing closing braces).

**Root Cause**
- Hit `max_tokens` on long structured output (pack was large).
- Fix attempt also hit `max_tokens`, so JSON remained truncated.

**Fix**
- Increase `maxTokens` for pack generation and JSON-fix step.
- Add strict output length limits (caps on bullets/questions).

**Prevent (Hardening)**
- In `llm.ts`, return metadata including `stop_reason`.
- If `stop_reason === "max_tokens"`, retry once with higher `max_tokens`.
- Add strict “budget” rules in prompt:
  - rightsSnapshot.bullets <= 5
  - questionsToAsk categories <= 4
  - questions per category <= 4
  - redFlags <= 3
  - nextSteps <= 6
- Add automated test case that ensures output parses + validates.

---

## 2026-01-18 — JSON Fences (```json)

**Symptom**
- Normalize step returned output wrapped in ```json code fences.

**Root Cause**
- Model habit; not harmful but can break naive JSON parsing.

**Fix**
- Implement `extractFirstJsonObject()` / de-fence parsing in `safeJsonParse`.

**Prevent**
- Add explicit prompt rule: "Do not wrap JSON in code fences."
- Keep robust parsing anyway (models regress).

---

## Notes / Future Hardening Checklist

- [ ] Add `stop_reason` handling + retry-on-truncation (pack + fix).
- [ ] Add “schema mismatch” retry path (if JSON valid but fails Zod).
- [ ] Add token budgeting rules to prompt permanently.
- [ ] Add golden test set + CI check: generate -> parse -> validate.
- [ ] Add redaction policy for debug logs (PII safety).

# Beta Issues Log

This document tracks recurring issues, architectural weaknesses, and UX problems discovered during beta testing.

---

## 2026-01-18 — LLM Output Truncation

**Issue**
Claude truncated long JSON outputs, resulting in invalid JSON and schema failures.

**Root Cause**
max_tokens too low for large structured outputs (pack generation + fix pass).

**Fix**
- Increased pack maxTokens to 4500
- Increased fix maxTokens to 4000
- Added stricter length limits in prompt

**Lesson**
LLMs do not guarantee full structured output unless token budget is enforced.

**Future Improvement**
Detect `stop_reason === "max_tokens"` and auto-retry with higher budget.

---

(Add new issues below)
