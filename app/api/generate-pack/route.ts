import { NextResponse } from "next/server";
import { z } from "zod";
import { generatePack } from "@/lib/generatePack";
import { makePackId } from "@/lib/packId";

const ReqSchema = z.object({
  state: z.string().min(2).max(2),
  meetingType: z.string().min(2).max(30),
  childAge: z.number().int().min(1).max(22),
  diagnoses: z.array(z.string()).default([]),
  currentSupports: z.string().default(""),
  concernsText: z.string().min(1).max(4000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const input = ReqSchema.parse(body);

    const { pack } = await generatePack({
      state: input.state.toUpperCase(),
      meetingType: input.meetingType,
      childAge: input.childAge,
      diagnoses: input.diagnoses,
      currentSupports: input.currentSupports,
      concernsText: input.concernsText,
    });

    const id = makePackId();

    return NextResponse.json({ id, pack });
  } catch (err: any) {
    console.error(err);
    const message =
      err?.message ?? "Unexpected error generating the prep pack.";
    return NextResponse.json(
      { error: message },
      { status: 400 }
    );
  }
}
