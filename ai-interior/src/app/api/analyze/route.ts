import { NextResponse } from "next/server";
import { getOpenAI } from "@/lib/openai";
import type { ChatCompletionCreateParamsNonStreaming } from "openai/resources/chat/completions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const openai = getOpenAI();

    const contentType = req.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return NextResponse.json({ error: "Invalid content-type" }, { status: 400 });
    }

    const body = await req.json();
    const { imageDataUrl, prompt } = body as { imageDataUrl?: string; prompt?: string };

    if (!imageDataUrl) {
      return NextResponse.json({ error: "Missing imageDataUrl" }, { status: 400 });
    }

    const messages: ChatCompletionCreateParamsNonStreaming["messages"] = [
      {
        role: "system",
        content:
          "You are an expert interior designer. Analyze the room photo and suggest improvements across style, layout, color, lighting, and furnishings. Be specific and actionable.",
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: prompt ?? "Please analyze this room and propose improvements.",
          },
          { type: "image_url", image_url: { url: imageDataUrl } },
        ],
      },
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      temperature: 0.7,
    });

    const text = response.choices?.[0]?.message?.content || "";
    return NextResponse.json({ suggestions: text });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Server error";
    console.error("/api/analyze error", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
