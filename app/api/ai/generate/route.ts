import { NextRequest } from "next/server";
import { generateEmailWithAI, improveEmail } from "@/lib/ai";

export async function POST(request: NextRequest) {
  const body = await request.json();

  try {
    if (body.action === "improve") {
      const result = await improveEmail(body.subject, body.body, body.instruction);
      return Response.json(result);
    }

    const result = await generateEmailWithAI({
      niche: body.niche || "general",
      recipientName: body.recipientName,
      recipientEmail: body.recipientEmail || "",
      company: body.company,
      senderName: body.senderName,
      senderEmail: body.senderEmail,
      customContext: body.customContext,
    });

    return Response.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "AI generation failed";
    return Response.json({ error: msg }, { status: 500 });
  }
}
