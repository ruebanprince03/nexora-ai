import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

type IncomingMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 30) {
      return NextResponse.json({ error: "Send between 1 and 30 messages." }, { status: 400 });
    }
    const messages: IncomingMessage[] = body.messages.map((message: IncomingMessage) => {
      if (!message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string") {
        throw new Error("Invalid message format.");
      }
      return { role: message.role, content: message.content.slice(0, 6000) };
    });
    if (!messages.some(message => message.role === "user")) {
      return NextResponse.json({ error: "Please enter a message first." }, { status: 400 });
    }
    const result = await generateText({
      model: process.env.NEXORA_AI_MODEL || "nvidia/nemotron-3.5-lightning",
      system: "You are Nexora, a helpful and thoughtful AI assistant inside NEXORA AI. Be clear, warm, accurate, and useful. Explain complex ideas simply. If unsure, say so. Never claim to have performed actions you cannot perform.",
      messages,
      maxOutputTokens: 800,
      temperature: 0.7
    });
    return NextResponse.json({ text: result.text });
  } catch (error) {
    if (error instanceof Error && error.message === "Invalid message format.") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("NEXORA chat error:", error);
    return NextResponse.json({ error: "Nexora couldn't reach its AI model. Check AI Gateway model access and try again." }, { status: 503 });
  }
}
