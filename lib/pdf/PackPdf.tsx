import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { Pack } from "@/lib/schema";

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 11,
    fontFamily: "Helvetica",
    lineHeight: 1.35,
  },
  title: {
    fontSize: 18,
    marginBottom: 6,
    fontWeight: 700,
  },
  subtitle: {
    fontSize: 11,
    marginBottom: 14,
    color: "#333",
  },
  pillRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
    flexWrap: "wrap",
  },
  pill: {
    fontSize: 10,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DDD",
  },
  section: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#EEE",
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 6,
  },
  para: {
    marginBottom: 6,
    color: "#111",
  },
  bullet: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 4,
  },
  bulletDot: { width: 10, textAlign: "center" },
  bulletText: { flex: 1 },
  smallNote: { fontSize: 9, color: "#444", marginTop: 6 },
  category: { fontSize: 11, fontWeight: 700, marginTop: 6, marginBottom: 4 },
  monoBox: {
    borderWidth: 1,
    borderColor: "#EEE",
    padding: 10,
    borderRadius: 6,
    fontSize: 9,
    fontFamily: "Courier",
    whiteSpace: "pre-wrap" as any, // react-pdf types can be picky; it's ok
  },
});

function Bullets({ items }: { items: string[] }) {
  return (
    <View>
      {items.map((t, idx) => (
        <View key={idx} style={styles.bullet}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

export function PackPdf({ pack, generatedAtISO }: { pack: Pack; generatedAtISO: string }) {
  const title = "IEP Meeting Prep Pack";
  const subtitle = `Generated ${new Date(generatedAtISO).toLocaleString()}  •  State: ${pack.meta.state}  •  Meeting: ${pack.meta.meetingType}`;

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.pillRow}>
          <Text style={styles.pill}>Warm + Reality-based</Text>
          <Text style={styles.pill}>Not legal advice</Text>
          <Text style={styles.pill}>Bring to meeting</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Quick context</Text>
          <Text style={styles.para}>{pack.meta.childProfileSummary}</Text>
          <Text style={styles.para}>
            <Text style={{ fontWeight: 700 }}>Supportive note: </Text>
            {pack.tone.supportiveOpening}
          </Text>
          <Text style={styles.para}>
            <Text style={{ fontWeight: 700 }}>Grounding: </Text>
            {pack.tone.groundingStatement}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Rights snapshot</Text>
          <Text style={styles.para}>{pack.rightsSnapshot.headline}</Text>
          <Bullets items={pack.rightsSnapshot.bullets} />
          <Text style={styles.smallNote}>{pack.meta.confidenceNotes}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Meeting plan</Text>

          <Text style={styles.category}>Goals for this meeting</Text>
          <Bullets items={pack.meetingPlan.goalsForThisMeeting} />

          <Text style={styles.category}>Proposed agenda</Text>
          <Bullets items={pack.meetingPlan.proposedAgenda} />

          <Text style={styles.category}>Questions to ask</Text>
          {pack.meetingPlan.questionsToAsk.map((q, i) => (
            <View key={i} style={{ marginBottom: 6 }}>
              <Text style={{ fontWeight: 700 }}>{q.category}</Text>
              <Bullets items={q.questions} />
            </View>
          ))}

          <Text style={styles.category}>What to bring</Text>
          <Bullets items={pack.meetingPlan.whatToBring} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Requests to consider</Text>

          <Text style={styles.category}>Services & supports</Text>
          <Bullets items={pack.requestsToConsider.servicesSupports} />

          <Text style={styles.category}>Accommodations</Text>
          <Bullets items={pack.requestsToConsider.accommodations} />

          <Text style={styles.category}>Evaluations / assessments</Text>
          <Bullets items={pack.requestsToConsider.evaluationsAssessments} />

          <Text style={styles.category}>Behavior supports</Text>
          <Bullets items={pack.requestsToConsider.behaviorSupports} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Red flags & scripts</Text>
          {pack.redFlags.map((rf, i) => (
            <View key={i} style={{ marginBottom: 8 }}>
              <Text style={{ fontWeight: 700 }}>{rf.flag}</Text>
              <Text style={styles.para}>{rf.whyItMatters}</Text>
              <Text style={styles.para}>
                <Text style={{ fontWeight: 700 }}>What to say: </Text>
                {rf.whatToSay}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Documentation toolkit</Text>

          <Text style={styles.category}>Meeting notes template</Text>
          <Text style={styles.monoBox}>{pack.documentationToolkit.meetingNotesTemplate}</Text>

          <Text style={styles.category}>Follow-up email template</Text>
          <Text style={styles.monoBox}>{pack.documentationToolkit.followUpEmailTemplate}</Text>

          <Text style={styles.category}>Service tracking starter</Text>
          <Bullets items={pack.documentationToolkit.serviceTrackingStarter} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Boundaries & next steps</Text>
          <Text style={styles.para}>{pack.boundaries.notLegalAdvice}</Text>

          <Text style={styles.category}>When to seek help</Text>
          <Bullets items={pack.boundaries.whenToSeekHelp} />

          <Text style={styles.category}>Next steps</Text>
          <Bullets items={pack.nextSteps} />
        </View>
      </Page>
    </Document>
  );
}
