"use client";

import { useCallback, useMemo, useRef, useState } from "react";

type DesignStyle =
  | "Modern"
  | "Scandinavian"
  | "Minimalist"
  | "Industrial"
  | "Mid-century"
  | "Bohemian"
  | "Japandi"
  | "Coastal"
  | "Traditional"
  | "Art Deco"
  | "Rustic"
  | "Transitional";

export default function Home() {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [style, setStyle] = useState<DesignStyle>("Modern");
  const [prompt, setPrompt] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string>("");
  const [isRendering, setIsRendering] = useState(false);
  const [renderedDataUrl, setRenderedDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const styles = useMemo<DesignStyle[]>(
    () => [
      "Modern",
      "Scandinavian",
      "Minimalist",
      "Industrial",
      "Mid-century",
      "Bohemian",
      "Japandi",
      "Coastal",
      "Traditional",
      "Art Deco",
      "Rustic",
      "Transitional",
    ],
    []
  );

  const onFileSelected = useCallback((file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageDataUrl(reader.result as string);
      setRenderedDataUrl(null);
      setAnalysis("");
      setError("");
    };
    reader.onerror = () => setError("Failed to read image.");
    reader.readAsDataURL(file);
  }, []);

  const onDrop = useCallback<React.DragEventHandler<HTMLDivElement>>(
    (e) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      onFileSelected(file ?? null);
    },
    [onFileSelected]
  );

  const analyzeRoom = useCallback(async () => {
    if (!imageDataUrl) return;
    setIsAnalyzing(true);
    setError("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ imageDataUrl, prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to analyze");
      setAnalysis(data.suggestions ?? "");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Analysis failed";
      setError(message);
    } finally {
      setIsAnalyzing(false);
    }
  }, [imageDataUrl, prompt]);

  const renderConcept = useCallback(async () => {
    if (!imageDataUrl) return;
    setIsRendering(true);
    setError("");
    try {
      const res = await fetch("/api/render", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ imageDataUrl, style }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to render");
      const b64 = data.imageBase64 as string;
      setRenderedDataUrl(`data:image/png;base64,${b64}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Rendering failed";
      setError(message);
    } finally {
      setIsRendering(false);
    }
  }, [imageDataUrl, style]);

  return (
    <div className="min-h-screen w-full bg-background text-foreground p-6 sm:p-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">AI Interior Designer</h1>
        <p className="text-muted-foreground mt-1">Upload a room photo. Analyze suggestions or generate styled concepts.</p>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div
              onDrop={onDrop}
              onDragOver={(e) => e.preventDefault()}
              className="border border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-3 text-center cursor-pointer hover:bg-foreground/5"
              onClick={() => fileInputRef.current?.click()}
            >
              {imageDataUrl ? (
                <img
                  src={imageDataUrl}
                  alt="Uploaded room"
                  className="w-full h-auto rounded-lg max-h-[420px] object-contain"
                />
              ) : (
                <>
                  <div className="text-lg font-medium">Drop a room photo here</div>
                  <div className="text-sm text-muted-foreground">or click to browse</div>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onFileSelected(e.target.files?.[0] ?? null)}
              />
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">Style</label>
                <select
                  className="border rounded-md px-3 py-2 bg-background"
                  value={style}
                  onChange={(e) => setStyle(e.target.value as DesignStyle)}
                >
                  {styles.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">Analysis prompt (optional)</label>
                <input
                  className="border rounded-md px-3 py-2 bg-background"
                  placeholder="e.g., focus on storage and lighting"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                className="inline-flex items-center justify-center rounded-md bg-black text-white px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!imageDataUrl || isAnalyzing}
                onClick={analyzeRoom}
              >
                {isAnalyzing ? "Analyzing…" : "Analyze room"}
              </button>
              <button
                className="inline-flex items-center justify-center rounded-md border px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!imageDataUrl || isRendering}
                onClick={renderConcept}
              >
                {isRendering ? "Rendering…" : `Render ${style}`}
              </button>
            </div>

            {error && (
              <div className="mt-4 text-red-600 text-sm">{error}</div>
            )}

            {analysis && (
              <div className="mt-6">
                <h2 className="text-xl font-semibold">Design suggestions</h2>
                <div className="mt-2 whitespace-pre-wrap text-sm leading-6 opacity-90">
                  {analysis}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="border rounded-xl p-4 min-h-[300px] flex items-center justify-center bg-foreground/5">
              {renderedDataUrl ? (
                <img
                  src={renderedDataUrl}
                  alt="Rendered concept"
                  className="w-full h-auto rounded-lg max-h-[560px] object-contain"
                />
              ) : (
                <div className="text-sm text-muted-foreground">Generated concept will appear here</div>
              )}
            </div>
            {renderedDataUrl && (
              <div className="mt-3 flex gap-3">
                <a
                  className="inline-flex items-center justify-center rounded-md border px-4 py-2"
                  href={renderedDataUrl}
                  download={`concept-${style}.png`}
                >
                  Download PNG
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
