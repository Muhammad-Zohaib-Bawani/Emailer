import Groq from "groq-sdk";

export async function generateEmailWithAI({
  niche,
  recipientName,
  recipientEmail,
  company,
  senderName,
  senderEmail,
  customContext,
}: {
  niche: string;
  recipientName?: string;
  recipientEmail: string;
  company?: string;
  senderName?: string;
  senderEmail?: string;
  customContext?: string;
}): Promise<{ subject: string; body: string }> {
  if (!process.env.GROQ_API_KEY) {
    return generateTemplateEmail({ niche, recipientName, company, senderName, senderEmail });
  }

  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const prompt = `Write a professional cold email for a freelancer reaching out to a potential client.

Details:
- Recipient niche/industry: ${niche}
- Recipient name: ${recipientName || "the recipient"}
- Recipient company: ${company || "their company"}
- Sender: ${senderName || "a freelancer"} (${senderEmail || ""})
- Extra context: ${customContext || "none"}

Requirements:
- Keep it concise (3-4 short paragraphs)
- Personalized and relevant to their niche
- Professional but conversational tone
- Clear value proposition
- Soft call-to-action (schedule a quick call or reply)
- No salesy language or buzzwords
- Do NOT use placeholders like [Your Name] - use the actual values

Respond with JSON in this exact format:
{"subject": "...", "body": "..."}
The body should use plain text with newlines (\\n) for paragraphs.`;

  const completion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "llama-3.1-8b-instant",
    temperature: 0.7,
    response_format: { type: "json_object" },
  });

  const text = completion.choices[0]?.message?.content || "{}";
  const parsed = JSON.parse(text);
  return { subject: parsed.subject || "Following up", body: parsed.body || "" };
}

export async function improveEmail(subject: string, body: string, instruction: string): Promise<{ subject: string; body: string }> {
  if (!process.env.GROQ_API_KEY) {
    return { subject, body };
  }

  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const prompt = `Improve this cold email based on the instruction.

Current subject: ${subject}
Current body:
${body}

Instruction: ${instruction}

Respond with JSON: {"subject": "...", "body": "..."}`;

  const completion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "llama-3.1-8b-instant",
    temperature: 0.7,
    response_format: { type: "json_object" },
  });

  const text = completion.choices[0]?.message?.content || "{}";
  const parsed = JSON.parse(text);
  return { subject: parsed.subject || subject, body: parsed.body || body };
}

function generateTemplateEmail({
  niche,
  recipientName,
  company,
  senderName,
  senderEmail,
}: {
  niche: string;
  recipientName?: string;
  company?: string;
  senderName?: string;
  senderEmail?: string;
}): { subject: string; body: string } {
  const name = recipientName || "there";
  const co = company ? ` at ${company}` : "";
  const sender = senderName || "Oliver";

  const templates: Record<string, { subject: string; body: string }> = {
    default: {
      subject: `Quick question about ${niche}`,
      body: `Hi ${name},

I came across your work${co} and was impressed by what you're doing in the ${niche} space.

I'm a freelancer specializing in helping ${niche} businesses grow through [your service]. I've helped similar companies achieve [specific result], and I believe I can do the same for you.

Would you be open to a quick 15-minute call this week to explore if there's a fit?

Best regards,
${sender}`,
    },
  };

  return templates.default;
}
