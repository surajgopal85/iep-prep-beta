"use client";

import { useState } from "react";

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY", "DC"
];

const MEETING_TYPES = [
  "Initial Evaluation",
  "Annual IEP Review",
  "Triennial Review",
  "Eligibility Determination",
  "Manifestation Determination",
  "Transition Planning",
  "IEP Amendment",
  "Other"
];

type Pack = {
  meta: {
    version: string;
    state: string;
    meetingType: string;
    childProfileSummary: string;
    confidenceNotes: string;
  };
  tone: {
    supportiveOpening: string;
    groundingStatement: string;
  };
  rightsSnapshot: {
    headline: string;
    bullets: string[];
  };
  meetingPlan: {
    goalsForThisMeeting: string[];
    proposedAgenda: string[];
    questionsToAsk: { category: string; questions: string[] }[];
    whatToBring: string[];
  };
  requestsToConsider: {
    servicesSupports: string[];
    accommodations: string[];
    evaluationsAssessments: string[];
    behaviorSupports: string[];
  };
  redFlags: { flag: string; whyItMatters: string; whatToSay: string }[];
  documentationToolkit: {
    meetingNotesTemplate: string;
    followUpEmailTemplate: string;
    serviceTrackingStarter: string[];
  };
  boundaries: {
    notLegalAdvice: string;
    whenToSeekHelp: string[];
  };
  nextSteps: string[];
};

export default function Home() {
  const [form, setForm] = useState({
    state: "CA",
    meetingType: "Annual IEP Review",
    childAge: 8,
    diagnoses: "",
    currentSupports: "",
    concernsText: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pack, setPack] = useState<Pack | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPack(null);

    try {
      const res = await fetch("/api/generate-pack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state: form.state,
          meetingType: form.meetingType,
          childAge: Number(form.childAge),
          diagnoses: form.diagnoses
            .split(",")
            .map((d) => d.trim())
            .filter(Boolean),
          currentSupports: form.currentSupports,
          concernsText: form.concernsText,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate pack");
      }
      setPack(data.pack);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">IEP Meeting Prep Pack Generator</h1>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow mb-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">State</label>
              <select
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full border rounded px-3 py-2"
              >
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Meeting Type</label>
              <select
                value={form.meetingType}
                onChange={(e) => setForm({ ...form, meetingType: e.target.value })}
                className="w-full border rounded px-3 py-2"
              >
                {MEETING_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Child&apos;s Age</label>
            <input
              type="number"
              min={1}
              max={22}
              value={form.childAge}
              onChange={(e) => setForm({ ...form, childAge: Number(e.target.value) })}
              className="w-32 border rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Diagnoses (comma-separated)</label>
            <input
              type="text"
              value={form.diagnoses}
              onChange={(e) => setForm({ ...form, diagnoses: e.target.value })}
              placeholder="e.g., ADHD, Dyslexia, Autism"
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Current Supports</label>
            <textarea
              value={form.currentSupports}
              onChange={(e) => setForm({ ...form, currentSupports: e.target.value })}
              placeholder="Describe any current IEP services, accommodations, or supports..."
              rows={3}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Your Concerns *</label>
            <textarea
              value={form.concernsText}
              onChange={(e) => setForm({ ...form, concernsText: e.target.value })}
              placeholder="What are your main concerns going into this meeting? What do you hope to achieve?"
              rows={4}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || !form.concernsText.trim()}
            className="bg-blue-600 text-white px-6 py-2 rounded font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Generating..." : "Generate Prep Pack"}
          </button>
        </form>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent" />
            <span className="ml-3 text-zinc-600">Generating your prep pack...</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded mb-8">
            {error}
          </div>
        )}

        {pack && <PackDisplay pack={pack} state={form.state} meetingType={form.meetingType} />}
      </div>
    </div>
  );
}

function PackDisplay({ pack, state, meetingType }: { pack: Pack; state: string; meetingType: string }) {
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const res = await fetch("/api/download-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pack, state, meetingType }),
      });

      if (!res.ok) {
        throw new Error("Failed to generate PDF");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "iep-prep-pack.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Failed to download PDF");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={handleDownloadPdf}
          disabled={downloading}
          className="bg-green-600 text-white px-4 py-2 rounded font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {downloading ? "Generating PDF..." : "Download as PDF"}
        </button>
      </div>

      <Section title="Before You Go In">
        <p className="text-zinc-700 italic mb-2">{pack.tone.supportiveOpening}</p>
        <p className="text-zinc-600">{pack.tone.groundingStatement}</p>
      </Section>

      <Section title={pack.rightsSnapshot.headline}>
        <ul className="list-disc pl-5 space-y-1">
          {pack.rightsSnapshot.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      </Section>

      <Section title="Meeting Plan">
        <h4 className="font-medium mt-2 mb-1">Goals for This Meeting</h4>
        <ul className="list-disc pl-5 space-y-1">
          {pack.meetingPlan.goalsForThisMeeting.map((g, i) => (
            <li key={i}>{g}</li>
          ))}
        </ul>

        <h4 className="font-medium mt-4 mb-1">Proposed Agenda</h4>
        <ol className="list-decimal pl-5 space-y-1">
          {pack.meetingPlan.proposedAgenda.map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ol>

        <h4 className="font-medium mt-4 mb-1">Questions to Ask</h4>
        {pack.meetingPlan.questionsToAsk.map((cat, i) => (
          <div key={i} className="mb-3">
            <p className="font-medium text-sm text-zinc-600">{cat.category}</p>
            <ul className="list-disc pl-5">
              {cat.questions.map((q, j) => (
                <li key={j}>{q}</li>
              ))}
            </ul>
          </div>
        ))}

        <h4 className="font-medium mt-4 mb-1">What to Bring</h4>
        <ul className="list-disc pl-5 space-y-1">
          {pack.meetingPlan.whatToBring.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      </Section>

      <Section title="Requests to Consider">
        {pack.requestsToConsider.servicesSupports.length > 0 && (
          <>
            <h4 className="font-medium mt-2 mb-1">Services & Supports</h4>
            <ul className="list-disc pl-5 space-y-1">
              {pack.requestsToConsider.servicesSupports.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </>
        )}

        {pack.requestsToConsider.accommodations.length > 0 && (
          <>
            <h4 className="font-medium mt-4 mb-1">Accommodations</h4>
            <ul className="list-disc pl-5 space-y-1">
              {pack.requestsToConsider.accommodations.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </>
        )}

        {pack.requestsToConsider.evaluationsAssessments.length > 0 && (
          <>
            <h4 className="font-medium mt-4 mb-1">Evaluations & Assessments</h4>
            <ul className="list-disc pl-5 space-y-1">
              {pack.requestsToConsider.evaluationsAssessments.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </>
        )}

        {pack.requestsToConsider.behaviorSupports.length > 0 && (
          <>
            <h4 className="font-medium mt-4 mb-1">Behavior Supports</h4>
            <ul className="list-disc pl-5 space-y-1">
              {pack.requestsToConsider.behaviorSupports.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </>
        )}
      </Section>

      {pack.redFlags.length > 0 && (
        <Section title="Red Flags to Watch For">
          <div className="space-y-4">
            {pack.redFlags.map((rf, i) => (
              <div key={i} className="bg-red-50 p-4 rounded">
                <p className="font-medium text-red-800">{rf.flag}</p>
                <p className="text-sm text-red-700 mt-1"><strong>Why it matters:</strong> {rf.whyItMatters}</p>
                <p className="text-sm text-red-700 mt-1"><strong>What to say:</strong> &quot;{rf.whatToSay}&quot;</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section title="Documentation Toolkit">
        <h4 className="font-medium mt-2 mb-1">Meeting Notes Template</h4>
        <pre className="bg-zinc-100 p-3 rounded text-sm whitespace-pre-wrap">{pack.documentationToolkit.meetingNotesTemplate}</pre>

        <h4 className="font-medium mt-4 mb-1">Follow-Up Email Template</h4>
        <pre className="bg-zinc-100 p-3 rounded text-sm whitespace-pre-wrap">{pack.documentationToolkit.followUpEmailTemplate}</pre>

        {pack.documentationToolkit.serviceTrackingStarter.length > 0 && (
          <>
            <h4 className="font-medium mt-4 mb-1">Service Tracking Ideas</h4>
            <ul className="list-disc pl-5 space-y-1">
              {pack.documentationToolkit.serviceTrackingStarter.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </>
        )}
      </Section>

      <Section title="Important Boundaries">
        <p className="text-zinc-600 mb-3">{pack.boundaries.notLegalAdvice}</p>
        <h4 className="font-medium mb-1">When to Seek Help</h4>
        <ul className="list-disc pl-5 space-y-1">
          {pack.boundaries.whenToSeekHelp.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      </Section>

      <Section title="Your Next Steps">
        <ol className="list-decimal pl-5 space-y-1">
          {pack.nextSteps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </Section>

      <div className="flex justify-center pt-4">
        <button
          onClick={handleDownloadPdf}
          disabled={downloading}
          className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {downloading ? "Generating PDF..." : "Download as PDF"}
        </button>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-3 border-b pb-2">{title}</h3>
      {children}
    </div>
  );
}
