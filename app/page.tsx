"use client";

import { useState, useCallback, useEffect } from "react";
import { RefreshCw, Zap } from "lucide-react";
import DropZone from "@/components/DropZone";
import ImagePreviewGrid from "@/components/ImagePreviewGrid";
import EnhanceButton from "@/components/EnhanceButton";
import ResultsGrid from "@/components/ResultsGrid";
import { type ResultData } from "@/components/ResultCard";

const MAX_FILES = 5;

type AppState = "idle" | "selected" | "processing" | "done";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [results, setResults] = useState<ResultData[]>([]);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Generate object URL previews whenever files change
  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  const handleFilesSelected = useCallback((incoming: File[]) => {
    setFiles((prev) => {
      const combined = [...prev, ...incoming];
      return combined.slice(0, MAX_FILES);
    });
    setAppState("selected");
    setGlobalError(null);
  }, []);

  const handleRemove = useCallback((index: number) => {
    setFiles((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length === 0) setAppState("idle");
      return next;
    });
  }, []);

  const handleEnhance = useCallback(async () => {
    if (files.length === 0) return;
    setGlobalError(null);

    // Build initial processing skeleton results
    const initialResults: ResultData[] = files.map((f, i) => ({
      index: i,
      name: f.name,
      originalPreview: previews[i],
      status: "processing",
    }));
    setResults(initialResults);
    setAppState("processing");

    // Build form data
    const formData = new FormData();
    files.forEach((f) => formData.append("images", f));

    try {
      const res = await fetch("/api/enhance", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();

      if (!res.ok) {
        setGlobalError(json.error ?? "Something went wrong. Please try again.");
        setAppState("selected");
        setResults([]);
        return;
      }

      const apiResults: Array<{
        index: number;
        name: string;
        enhanced?: string;
        mimeType?: string;
        error?: string;
      }> = json.results;

      const finalResults: ResultData[] = files.map((f, i) => {
        const apiResult = apiResults.find((r) => r.index === i);
        if (!apiResult || apiResult.error) {
          return {
            index: i,
            name: f.name,
            originalPreview: previews[i],
            error: apiResult?.error ?? "No result returned",
            status: "error",
          };
        }
        return {
          index: i,
          name: f.name,
          originalPreview: previews[i],
          enhanced: apiResult.enhanced,
          mimeType: apiResult.mimeType,
          status: "done",
        };
      });

      setResults(finalResults);
      setAppState("done");
    } catch {
      setGlobalError("Network error. Please check your connection and try again.");
      setAppState("selected");
      setResults([]);
    }
  }, [files, previews]);

  const handleReset = useCallback(() => {
    setFiles([]);
    setPreviews([]);
    setResults([]);
    setGlobalError(null);
    setAppState("idle");
  }, []);

  const isProcessing = appState === "processing";
  const isDone = appState === "done";

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 border border-cyan-500/30">
              <Zap className="h-4 w-4 text-cyan-400" />
            </div>
            <span className="text-lg font-bold font-heading text-white tracking-tight">
              Crisp<span className="text-cyan-400">AI</span>
            </span>
          </div>
          <span className="hidden sm:flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1 text-xs text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
            Powered by Gemini
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-12 space-y-12">

          {/* Hero section */}
          {!isDone && (
            <section className="text-center space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-4 py-1.5 text-sm text-cyan-400 mb-2">
                <Zap className="w-3.5 h-3.5" />
                AI-Powered Image Enhancement
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-heading text-white leading-tight">
                Enhance Any Image{" "}
                <span className="text-cyan-400 glow-cyan-text">to 4K</span>
                <br className="hidden sm:block" /> Instantly
              </h1>
              <p className="mx-auto max-w-xl text-lg text-slate-400 leading-relaxed">
                Upload up to 5 images. One click. Get back sharp, noise-free,
                high-resolution results powered by Google Gemini.
              </p>
            </section>
          )}

          {/* Upload area */}
          {!isProcessing && !isDone && (
            <section className="space-y-6">
              <DropZone
                onFilesSelected={handleFilesSelected}
                maxFiles={MAX_FILES - files.length}
                disabled={files.length >= MAX_FILES}
              />

              {files.length > 0 && (
                <>
                  <ImagePreviewGrid
                    files={files}
                    previews={previews}
                    onRemove={handleRemove}
                    disabled={false}
                  />

                  {globalError && (
                    <p role="alert" className="text-sm text-red-400 text-center">
                      {globalError}
                    </p>
                  )}

                  <div className="flex justify-center">
                    <EnhanceButton
                      count={files.length}
                      loading={false}
                      onClick={handleEnhance}
                    />
                  </div>
                </>
              )}
            </section>
          )}

          {/* Processing CTA */}
          {isProcessing && (
            <section className="flex justify-center">
              <EnhanceButton count={files.length} loading={true} onClick={() => {}} />
            </section>
          )}

          {/* Results grid */}
          {(isProcessing || isDone) && results.length > 0 && (
            <section>
              <ResultsGrid results={results} />
            </section>
          )}

          {/* Reset after done */}
          {isDone && (
            <div className="flex justify-center pt-4">
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800
                           px-6 py-3 text-sm font-semibold text-slate-300 cursor-pointer
                           hover:border-slate-500 hover:text-white transition-colors duration-200"
              >
                <RefreshCw className="w-4 h-4" />
                Enhance More Images
              </button>
            </div>
          )}

          {/* Features grid - idle only */}
          {appState === "idle" && (
            <section className="grid gap-4 grid-cols-1 sm:grid-cols-3 pt-4">
              {[
                {
                  title: "4K Upscaling",
                  desc: "Gemini enhances resolution and recovers lost detail automatically.",
                },
                {
                  title: "Noise Reduction",
                  desc: "Remove grain and artifacts from low-quality or compressed images.",
                },
                {
                  title: "Batch Processing",
                  desc: "Enhance up to 5 images at once with a single click.",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className="rounded-xl border border-slate-700 bg-slate-800/50 p-5 space-y-2"
                >
                  <h3 className="font-semibold font-heading text-white">{f.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6">
        <div className="mx-auto max-w-6xl px-4 text-center text-xs text-slate-500">
          CrispAI &mdash; AI Image Enhancement &middot; Powered by Google Gemini
        </div>
      </footer>
    </div>
  );
}
