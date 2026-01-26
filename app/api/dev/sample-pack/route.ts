import { NextResponse } from "next/server";
import { generatePack } from "@/lib/generatePack";

export async function GET() {
  const { pack } = await generatePack({
    state: "FL",
    meetingType: "annual",
    childAge: 10,
    diagnoses: ["Autism", "ADHD"],
    currentSupports: "extra time, separate setting for tests",
    concernsText:
      "School says they cannot provide the special ed teacher minutes listed in the IEP due to staffing. I want to know what to ask in the meeting and how to document this calmly.",
  });

  return NextResponse.json({ pack, filename: "test-pack" }, { status: 200 });
}
