import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import type { Pack } from "../schema";
import { format } from "date-fns";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Helvetica",
    lineHeight: 1.4,
  },
  header: {
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  title: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    marginBottom: 6,
  },
  headerMeta: {
    fontSize: 10,
    color: "#666",
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    marginBottom: 8,
    color: "#1a1a1a",
    backgroundColor: "#f5f5f5",
    padding: 6,
  },
  subheading: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    marginTop: 10,
    marginBottom: 4,
  },
  paragraph: {
    marginBottom: 6,
  },
  italic: {
    fontFamily: "Helvetica-Oblique",
  },
  bullet: {
    flexDirection: "row",
    marginBottom: 3,
    paddingLeft: 10,
  },
  bulletPoint: {
    width: 15,
  },
  bulletText: {
    flex: 1,
  },
  numberedItem: {
    flexDirection: "row",
    marginBottom: 3,
    paddingLeft: 10,
  },
  number: {
    width: 20,
  },
  redFlagBox: {
    backgroundColor: "#fef2f2",
    padding: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#dc2626",
  },
  redFlagTitle: {
    fontFamily: "Helvetica-Bold",
    color: "#991b1b",
    marginBottom: 4,
  },
  redFlagText: {
    fontSize: 10,
    color: "#7f1d1d",
    marginBottom: 2,
  },
  templateBox: {
    backgroundColor: "#f5f5f5",
    padding: 10,
    marginBottom: 8,
    fontSize: 9,
  },
  categoryLabel: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#525252",
    marginTop: 6,
    marginBottom: 3,
  },
  disclaimer: {
    fontSize: 9,
    color: "#666",
    marginBottom: 6,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    fontSize: 8,
    color: "#999",
    textAlign: "center",
  },
});

function Bullet({ children }: { children: string }) {
  return (
    <View style={styles.bullet}>
      <Text style={styles.bulletPoint}>•</Text>
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

function NumberedItem({ num, children }: { num: number; children: string }) {
  return (
    <View style={styles.numberedItem}>
      <Text style={styles.number}>{num}.</Text>
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function PackPdfDocument({
  pack,
  state,
  meetingType,
  generatedAt,
}: {
  pack: Pack;
  state: string;
  meetingType: string;
  generatedAt: Date;
}) {
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>IEP Meeting Prep Pack</Text>
          <Text style={styles.headerMeta}>
            State: {state}  |  Meeting Type: {meetingType}  |  Generated: {format(generatedAt, "MMMM d, yyyy")}
          </Text>
        </View>

        {/* Before You Go In */}
        <Section title="Before You Go In">
          <Text style={[styles.paragraph, styles.italic]}>{pack.tone.supportiveOpening}</Text>
          <Text style={styles.paragraph}>{pack.tone.groundingStatement}</Text>
        </Section>

        {/* Rights Snapshot */}
        <Section title={pack.rightsSnapshot.headline}>
          {pack.rightsSnapshot.bullets.map((b, i) => (
            <Bullet key={i}>{b}</Bullet>
          ))}
        </Section>

        {/* Meeting Plan */}
        <Section title="Meeting Plan">
          <Text style={styles.subheading}>Goals for This Meeting</Text>
          {pack.meetingPlan.goalsForThisMeeting.map((g, i) => (
            <Bullet key={i}>{g}</Bullet>
          ))}

          <Text style={styles.subheading}>Proposed Agenda</Text>
          {pack.meetingPlan.proposedAgenda.map((a, i) => (
            <NumberedItem key={i} num={i + 1}>{a}</NumberedItem>
          ))}

          <Text style={styles.subheading}>Questions to Ask</Text>
          {pack.meetingPlan.questionsToAsk.map((cat, i) => (
            <View key={i}>
              <Text style={styles.categoryLabel}>{cat.category}</Text>
              {cat.questions.map((q, j) => (
                <Bullet key={j}>{q}</Bullet>
              ))}
            </View>
          ))}

          <Text style={styles.subheading}>What to Bring</Text>
          {pack.meetingPlan.whatToBring.map((w, i) => (
            <Bullet key={i}>{w}</Bullet>
          ))}
        </Section>

        <Text style={styles.footer}>
          This is not legal advice. Consult an attorney or advocate for specific legal guidance.
        </Text>
      </Page>

      {/* Page 2 - Requests and Red Flags */}
      <Page size="LETTER" style={styles.page}>
        {/* Requests to Consider */}
        <Section title="Requests to Consider">
          {pack.requestsToConsider.servicesSupports.length > 0 && (
            <>
              <Text style={styles.subheading}>Services & Supports</Text>
              {pack.requestsToConsider.servicesSupports.map((s, i) => (
                <Bullet key={i}>{s}</Bullet>
              ))}
            </>
          )}

          {pack.requestsToConsider.accommodations.length > 0 && (
            <>
              <Text style={styles.subheading}>Accommodations</Text>
              {pack.requestsToConsider.accommodations.map((a, i) => (
                <Bullet key={i}>{a}</Bullet>
              ))}
            </>
          )}

          {pack.requestsToConsider.evaluationsAssessments.length > 0 && (
            <>
              <Text style={styles.subheading}>Evaluations & Assessments</Text>
              {pack.requestsToConsider.evaluationsAssessments.map((e, i) => (
                <Bullet key={i}>{e}</Bullet>
              ))}
            </>
          )}

          {pack.requestsToConsider.behaviorSupports.length > 0 && (
            <>
              <Text style={styles.subheading}>Behavior Supports</Text>
              {pack.requestsToConsider.behaviorSupports.map((b, i) => (
                <Bullet key={i}>{b}</Bullet>
              ))}
            </>
          )}
        </Section>

        {/* Red Flags */}
        {pack.redFlags.length > 0 && (
          <Section title="Red Flags to Watch For">
            {pack.redFlags.map((rf, i) => (
              <View key={i} style={styles.redFlagBox}>
                <Text style={styles.redFlagTitle}>{rf.flag}</Text>
                <Text style={styles.redFlagText}>Why it matters: {rf.whyItMatters}</Text>
                <Text style={styles.redFlagText}>What to say: &quot;{rf.whatToSay}&quot;</Text>
              </View>
            ))}
          </Section>
        )}

        <Text style={styles.footer}>
          This is not legal advice. Consult an attorney or advocate for specific legal guidance.
        </Text>
      </Page>

      {/* Page 3 - Documentation Toolkit and Next Steps */}
      <Page size="LETTER" style={styles.page}>
        {/* Documentation Toolkit */}
        <Section title="Documentation Toolkit">
          <Text style={styles.subheading}>Meeting Notes Template</Text>
          <View style={styles.templateBox}>
            <Text>{pack.documentationToolkit.meetingNotesTemplate}</Text>
          </View>

          <Text style={styles.subheading}>Follow-Up Email Template</Text>
          <View style={styles.templateBox}>
            <Text>{pack.documentationToolkit.followUpEmailTemplate}</Text>
          </View>

          {pack.documentationToolkit.serviceTrackingStarter.length > 0 && (
            <>
              <Text style={styles.subheading}>Service Tracking Ideas</Text>
              {pack.documentationToolkit.serviceTrackingStarter.map((s, i) => (
                <Bullet key={i}>{s}</Bullet>
              ))}
            </>
          )}
        </Section>

        {/* Important Boundaries */}
        <Section title="Important Boundaries">
          <Text style={styles.disclaimer}>{pack.boundaries.notLegalAdvice}</Text>
          <Text style={styles.subheading}>When to Seek Help</Text>
          {pack.boundaries.whenToSeekHelp.map((w, i) => (
            <Bullet key={i}>{w}</Bullet>
          ))}
        </Section>

        {/* Next Steps */}
        <Section title="Your Next Steps">
          {pack.nextSteps.map((s, i) => (
            <NumberedItem key={i} num={i + 1}>{s}</NumberedItem>
          ))}
        </Section>

        <Text style={styles.footer}>
          This is not legal advice. Consult an attorney or advocate for specific legal guidance.
        </Text>
      </Page>
    </Document>
  );
}

export async function renderPackPdf(params: {
  pack: Pack;
  state: string;
  meetingType: string;
}): Promise<Uint8Array> {
  const doc = (
    <PackPdfDocument
      pack={params.pack}
      state={params.state}
      meetingType={params.meetingType}
      generatedAt={new Date()}
    />
  );

  const buffer = await renderToBuffer(doc);
  return new Uint8Array(buffer);
}
