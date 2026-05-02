"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Download, AlertCircle, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

export interface ResultData {
  index: number;
  name: string;
  originalPreview: string;
  enhanced?: string;
  mimeType?: string;
  error?: string;
  status: "processing" | "done" | "error";
}

interface ResultCardProps {
  result: ResultData;
}

const STAGES = [
  { label: "Analyzing image",      until: 12 },
  { label: "Enhancing details",    until: 28 },
  { label: "Upscaling to 4K",      until: 45 },
  { label: "Restoring textures",   until: 62 },
  { label: "Finalizing output",    until: 80 },
  { label: "Almost done",          until: 95 },
];

function ProcessingCard({ name, originalPreview }: { name: string; originalPreview: string }) {
  const [elapsed, setElapsed] = useState(0);
  // Progress eases toward 95% max - real completion snaps to 100 on done
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const tick = setInterval(() => {
      const secs = (Date.now() - start) / 1000;
      setElapsed(Math.floor(secs));
      // Ease progress: fast early, slows after 60s, caps at 95
      const p = Math.min(95, (secs / (secs + 18)) * 100);
      setProgress(p);
    }, 250);
    return () => clearInterval(tick);
  }, []);

  const stage = STAGES.find((s) => progress < s.until) ?? STAGES[STAGES.length - 1];
  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  const elapsedLabel = mins > 0
    ? `${mins}m ${secs.toString().padStart(2, "0")}s`
    : `${secs}s`;

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-800 overflow-hidden flex flex-col">
      {/* Image area with overlay */}
      <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
        {/* Original image - dimmed */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={originalPreview}
          alt={name}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: "brightness(0.35) blur(1px)" }}
        />

        {/* Center processing indicator */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6">
          {/* Spinning icon */}
          <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-cyan-500/10 border border-cyan-500/30">
            <Sparkles className="w-6 h-6 text-cyan-400" />
            {/* Spinning ring */}
            <svg
              className="absolute inset-0 w-14 h-14 -rotate-90"
              viewBox="0 0 56 56"
              style={{ animation: "spin 2s linear infinite" }}
            >
              <circle
                cx="28" cy="28" r="24"
                fill="none"
                stroke="rgba(0,255,255,0.15)"
                strokeWidth="2"
              />
              <circle
                cx="28" cy="28" r="24"
                fill="none"
                stroke="rgba(0,255,255,0.7)"
                strokeWidth="2"
                strokeDasharray={`${2 * Math.PI * 24 * (progress / 100)} ${2 * Math.PI * 24}`}
                strokeLinecap="round"
                style={{ transition: "stroke-dasharray 0.5s ease" }}
              />
            </svg>
          </div>

          {/* Stage label */}
          <p className="text-sm font-semibold text-cyan-300 font-heading tracking-wide">
            {stage.label}...
          </p>

          {/* Elapsed time */}
          <p className="text-xs text-slate-400 tabular-nums">{elapsedLabel} elapsed</p>
        </div>

        {/* File name badge */}
        <span className="absolute bottom-2 left-2 right-2 rounded-md bg-black/60 px-2 py-1 text-xs text-slate-400 truncate text-center pointer-events-none">
          {name}
        </span>
      </div>

      {/* Progress bar */}
      <div className="px-4 py-3 space-y-1.5 border-t border-slate-700">
        <div className="flex justify-between items-center">
          <span className="text-xs text-slate-400">{stage.label}</span>
          <span className="text-xs text-cyan-400 tabular-nums font-medium">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-700 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-green-400"
            style={{
              width: `${progress}%`,
              transition: "width 0.5s ease",
              boxShadow: "0 0 8px rgba(0,255,255,0.5)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default function ResultCard({ result }: ResultCardProps) {
  const { name, originalPreview, enhanced, mimeType, error, status } = result;

  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const enhancedSrc = enhanced
    ? `data:${mimeType ?? "image/png"};base64,${enhanced}`
    : null;

  const updateSlider = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pos = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(2, Math.min(98, pos)));
  }, []);

  const onMouseDown = (e: React.MouseEvent) => { dragging.current = true; updateSlider(e.clientX); };
  const onMouseMove = (e: React.MouseEvent) => { if (dragging.current) updateSlider(e.clientX); };
  const onMouseUp = () => { dragging.current = false; };
  const onTouchMove = (e: React.TouchEvent) => { updateSlider(e.touches[0].clientX); };

  const handleDownload = () => {
    if (!enhancedSrc) return;
    const a = document.createElement("a");
    a.href = enhancedSrc;
    const ext = (mimeType ?? "image/png").split("/")[1];
    const baseName = name.replace(/\.[^.]+$/, "");
    a.download = `${baseName}_crispai_enhanced.${ext}`;
    a.click();
  };

  if (status === "processing") {
    return <ProcessingCard name={name} originalPreview={originalPreview} />;
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl border border-red-900/50 bg-red-950/20 overflow-hidden">
        <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={originalPreview}
            alt={name}
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: "brightness(0.3) grayscale(1)" }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center">
            <AlertCircle className="w-8 h-8 text-red-400" />
            <p className="text-sm font-semibold text-red-300">{error ?? "Enhancement failed"}</p>
          </div>
        </div>
        <div className="px-4 py-3 border-t border-red-900/30">
          <p className="text-xs text-red-400 truncate">{name}</p>
        </div>
      </div>
    );
  }

  // --- Success: before/after slider ---
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-800 overflow-hidden flex flex-col">
      <div
        ref={containerRef}
        className="relative select-none overflow-hidden"
        style={{ aspectRatio: "4/3", cursor: "col-resize" }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onTouchMove={onTouchMove}
        aria-label="Before and after comparison slider"
      >
        {/* Enhanced (behind) */}
        {enhancedSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={enhancedSrc}
            alt={`Enhanced ${name}`}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        )}

        {/* Original (clipped left) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ width: `${sliderPos}%` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={originalPreview}
            alt={`Original ${name}`}
            className="absolute inset-0 w-full h-full object-cover"
            style={{ width: `${(100 / sliderPos) * 100}%`, maxWidth: "none" }}
          />
        </div>

        {/* Divider + handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white/90 pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 rounded-full bg-white shadow-lg">
            <ChevronLeft className="w-3 h-3 text-slate-700 -mr-0.5" />
            <ChevronRight className="w-3 h-3 text-slate-700 -ml-0.5" />
          </div>
        </div>

        {/* Labels */}
        <span className="absolute top-2 left-2 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-slate-300 pointer-events-none">
          Original
        </span>
        <span className="absolute top-2 right-2 rounded-md bg-green-900/80 px-2 py-1 text-xs font-medium text-green-300 pointer-events-none">
          Enhanced
        </span>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-slate-700">
        <p className="text-sm text-slate-400 truncate" title={name}>{name}</p>
        <button
          onClick={handleDownload}
          aria-label={`Download enhanced ${name}`}
          className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-green-500 px-3 py-1.5
                     text-xs font-semibold text-white cursor-pointer
                     hover:bg-green-400 transition-colors duration-200 active:scale-95"
        >
          <Download className="w-3.5 h-3.5" />
          Download
        </button>
      </div>
    </div>
  );
}
