import { NextRequest, NextResponse } from "next/server";
import { getOpenAI } from "@/lib/openai";
import { toFile } from "openai/uploads";

export const runtime = "nodejs"; // needed for file streaming
export const dynamic = "force-dynamic"; // no caching

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const image = form.get("image");
    const prompt = (form.get("prompt") as string) || "Redesign this room in a modern style.";

    if (!image || !(image instanceof File)) {
      return NextResponse.json({ error: "Missing image upload" }, { status: 400 });
    }

    const arrayBuffer = await image.arrayBuffer();
    const file = await toFile(Buffer.from(arrayBuffer), image.name || "room.jpg", {
      type: image.type || "image/jpeg",
    });

    const openai = getOpenAI();
    const result = await openai.images.edit({
      model: "gpt-image-1",
      image: file,
      prompt,
      size: "1024x1024",
      response_format: "b64_json",
    });

    const b64 = result.data?.[0]?.b64_json;
    if (!b64) {
      return NextResponse.json({ error: "No image returned from OpenAI" }, { status: 502 });
    }

    const dataUrl = `data:image/png;base64,${b64}`;
    return NextResponse.json({ image: dataUrl });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal error";
    console.error("/api/redesign error", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
