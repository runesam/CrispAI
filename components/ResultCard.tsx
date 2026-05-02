"use client";

import { useState, useRef, useCallback } from "react";
import { Download, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";

export interface ResultData {
  index: number;
  name: string;
  originalPreview: string; // base64 data URL
  enhanced?: string;       // base64 raw (no prefix)
  mimeType?: string;
  error?: string;
  status: "processing" | "done" | "error";
}

interface ResultCardProps {
  result: ResultData;
}

export default function ResultCard({ result }: ResultCardProps) {
  const { name, originalPreview, enhanced, mimeType, error, status } = result;

  // Slider position (0-100%)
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

  const onMouseDown = (e: React.MouseEvent) => {
    dragging.current = true;
    updateSlider(e.clientX);
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (dragging.current) updateSlider(e.clientX);
  };
  const onMouseUp = () => { dragging.current = false; };

  const onTouchMove = (e: React.TouchEvent) => {
    updateSlider(e.touches[0].clientX);
  };

  const handleDownload = () => {
    if (!enhancedSrc) return;
    const a = document.createElement("a");
    a.href = enhancedSrc;
    const ext = (mimeType ?? "image/png").split("/")[1];
    const baseName = name.replace(/\.[^.]+$/, "");
    a.download = `${baseName}_crispai_enhanced.${ext}`;
    a.click();
  };

  // --- Loading skeleton ---
  if (status === "processing") {
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-800 overflow-hidden">
        <div className="shimmer h-64 w-full" />
        <div className="p-4 space-y-2">
          <div className="shimmer h-4 w-3/4 rounded" />
          <div className="shimmer h-4 w-1/2 rounded" />
        </div>
      </div>
    );
  }

  // --- Error state ---
  if (status === "error") {
    return (
      <div className="rounded-2xl border border-red-900/50 bg-red-950/20 overflow-hidden">
        <div className="flex flex-col items-center justify-center h-48 gap-3 px-4 text-center">
          <AlertCircle className="w-8 h-8 text-red-400" />
          <div>
            <p className="text-sm font-semibold text-red-300">{name}</p>
            <p className="mt-1 text-xs text-red-400">{error ?? "Enhancement failed"}</p>
          </div>
        </div>
      </div>
    );
  }

  // --- Success state: before/after slider ---
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-800 overflow-hidden flex flex-col">
      {/* Compare slider */}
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
        {/* Enhanced image (full width, behind) */}
        {enhancedSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={enhancedSrc}
            alt={`Enhanced ${name}`}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        )}

        {/* Original image (clipped to left of slider) */}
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

        {/* Slider divider line */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white/90 pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        >
          {/* Handle */}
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
        <p className="text-sm text-slate-400 truncate" title={name}>
          {name}
        </p>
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
