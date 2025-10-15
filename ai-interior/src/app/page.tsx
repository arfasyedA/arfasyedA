"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

type PresetKey =
  | "Modern"
  | "Minimalist"
  | "Scandinavian"
  | "Industrial"
  | "Bohemian"
  | "Mid-century"
  | "Japandi";

const STYLE_PROMPTS: Record<PresetKey, string> = {
  Modern:
    "modern interior, clean lines, neutral palette, wood accents, LED lighting, cozy textures",
  Minimalist:
    "minimalist interior, decluttered, white and light greys, simple forms, natural light",
  Scandinavian:
    "scandinavian interior, light wood, soft textiles, airy, hygge, white walls",
  Industrial:
    "industrial loft interior, concrete, exposed brick, metal fixtures, darker palette",
  Bohemian:
    "bohemian interior, layered textiles, plants, eclectic, warm earthy tones",
  "Mid-century":
    "mid-century modern interior, walnut wood, tapered legs, bold accents, geometric",
  Japandi:
    "japandi interior, wabi-sabi, natural materials, neutral tones, minimal yet warm",
};

export default function Home() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<PresetKey>("Modern");
  const [customPrompt, setCustomPrompt] = useState("");
  const [resultImageUrl, setResultImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finalPrompt = useMemo(() => {
    const base = `Redesign this room in the style: ${selectedPreset}. Keep the room geometry, perspective, walls, doors and windows intact. Replace furniture, lighting and decor to reflect the style. Photorealistic, high detail, ray-traced lighting.`;
    return customPrompt.trim() ? `${base} ${customPrompt.trim()}` : base;
  }, [selectedPreset, customPrompt]);

  function onFileChange(file: File | null) {
    if (!file) {
      setImageFile(null);
      setImagePreviewUrl(null);
      return;
    }
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImagePreviewUrl(url);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResultImageUrl(null);
    if (!imageFile) {
      setError("Please upload a room photo.");
      return;
    }
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("style", selectedPreset);
      formData.append("prompt", `${STYLE_PROMPTS[selectedPreset]}. ${finalPrompt}`);
      const res = await fetch("/api/redesign", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(data.error || res.statusText);
      }
      const data: { image: string } = await res.json();
      setResultImageUrl(data.image);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to generate design.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="font-sans min-h-screen bg-background text-foreground">
      <main className="max-w-6xl mx-auto p-6 sm:p-10 space-y-8">
        <div className="flex items-center gap-3">
          <Image src="/next.svg" alt="Logo" width={120} height={26} className="dark:invert" />
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">AI Interior Designer</h1>
        </div>

        <form onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Room photo</label>
              <div className="border border-black/10 dark:border-white/20 rounded-xl p-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => onFileChange(e.target.files?.[0] || null)}
                  className="block w-full text-sm"
                />
                {imagePreviewUrl && (
                  <div className="mt-4 relative aspect-video w-full overflow-hidden rounded-lg border border-black/10 dark:border-white/15">
                    <Image
                      src={imagePreviewUrl}
                      alt="Uploaded room"
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(STYLE_PROMPTS) as PresetKey[]).map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setSelectedPreset(p)}
                  className={`px-3 py-2 rounded-lg border text-sm transition ${
                    selectedPreset === p
                      ? "bg-foreground text-background border-transparent"
                      : "border-black/10 dark:border-white/20 hover:bg-black/[.04] dark:hover:bg-white/[.06]"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Custom prompt (optional)</label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g., add a large rug, light oak flooring, floor-to-ceiling bookshelves"
                className="w-full min-h-24 rounded-xl border border-black/10 dark:border-white/20 bg-transparent p-3 text-sm focus:outline-none focus:ring-2 focus:ring-foreground/30"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={loading || !imageFile}
                className="h-11 px-5 rounded-xl bg-foreground text-background disabled:opacity-50"
              >
                {loading ? "Designing…" : "Redesign Room"}
              </button>
              {error && <p className="text-sm text-red-500">{error}</p>}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="border border-black/10 dark:border-white/20 rounded-xl p-4">
              <h2 className="text-base font-medium mb-3">Result</h2>
              {!resultImageUrl && (
                <p className="text-sm text-black/70 dark:text-white/70">Run the redesign to see the output here.</p>
              )}
              {resultImageUrl && (
                <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-black/10 dark:border-white/15">
                  <Image
                    src={resultImageUrl}
                    alt="Redesigned room"
                    fill
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    style={{ objectFit: "cover" }}
                  />
                </div>
              )}
            </div>
          </div>
        </form>

        <p className="text-xs text-black/60 dark:text-white/60">
          We do not store your images. Generation may take ~20–40 seconds.
        </p>
      </main>
    </div>
  );
}
