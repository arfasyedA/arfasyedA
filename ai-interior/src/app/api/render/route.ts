import { NextResponse } from "next/server";
import { getOpenAI } from "@/lib/openai";
import { toFile } from "openai/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function dataUrlToBuffer(dataUrl: string): Buffer {
  const commaIdx = dataUrl.indexOf(",");
  const b64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  return Buffer.from(b64, "base64");
}

export async function POST(req: Request) {
  try {
    const openai = getOpenAI();

    const contentType = req.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return NextResponse.json({ error: "Invalid content-type" }, { status: 400 });
    }

    const body = await req.json();
    const { imageDataUrl, style } = body as { imageDataUrl?: string; style?: string };

    if (!imageDataUrl) {
      return NextResponse.json({ error: "Missing imageDataUrl" }, { status: 400 });
    }

    const generationPrompt = `Reimagine this room in the ${style ?? "modern"} interior design style. Maintain room layout and architectural structure. Emphasize cohesive color palette, lighting plan, textures, and decor consistent with the requested style.`;

    const imageBuffer = dataUrlToBuffer(imageDataUrl);
    const roomFile = await toFile(imageBuffer, "room.png", { type: "image/png" });

    const response = await openai.images.edit({
      model: "gpt-image-1",
      image: roomFile,
      prompt: generationPrompt,
      size: "1024x1024",
    });

    const imageBase64 = response.data?.[0]?.b64_json;
    if (!imageBase64) {
      return NextResponse.json({ error: "No image generated" }, { status: 500 });
    }

    return NextResponse.json({ imageBase64 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Server error";
    console.error("/api/render error", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
