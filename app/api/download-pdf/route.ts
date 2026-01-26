import { NextResponse } from "next/server";
import { z } from "zod";
import { PackSchema } from "@/lib/schema";
import { renderPackPdf } from "@/lib/pdf/renderPackPdf";

const ReqSchema = z.object({
  pack: PackSchema,
  state: z.string(),
  meetingType: z.string(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { pack, state, meetingType } = ReqSchema.parse(body);

    const pdfBuffer = await renderPackPdf({ pack, state, meetingType });

    return new NextResponse(pdfBuffer.buffer as ArrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="iep-prep-pack.pdf"`,
      },
    });
  } catch (err: unknown) {
    console.error(err);
    const message =
      err instanceof Error ? err.message : "Failed to generate PDF";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
