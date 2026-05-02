"use client";

import { useRef, useState, useCallback } from "react";
import { UploadCloud, ImagePlus } from "lucide-react";

interface DropZoneProps {
  onFilesSelected: (files: File[]) => void;
  maxFiles?: number;
  disabled?: boolean;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE_MB = 10;

export default function DropZone({
  onFilesSelected,
  maxFiles = 5,
  disabled = false,
}: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = useCallback(
    (files: File[]): File[] | null => {
      setError(null);
      const valid = files.filter((f) => ALLOWED_TYPES.includes(f.type));
      if (valid.length !== files.length) {
        setError("Some files were skipped - only JPEG, PNG, WebP, and GIF are supported.");
      }
      const sized = valid.filter((f) => f.size <= MAX_SIZE_MB * 1024 * 1024);
      if (sized.length !== valid.length) {
        setError((prev) =>
          prev ? prev + " Some files exceed 10 MB." : "Some files exceed 10 MB and were skipped."
        );
      }
      if (sized.length === 0) return null;
      if (sized.length > maxFiles) {
        setError(`Maximum ${maxFiles} images allowed. First ${maxFiles} selected.`);
        return sized.slice(0, maxFiles);
      }
      return sized;
    },
    [maxFiles]
  );

  const handleFiles = useCallback(
    (raw: FileList | null) => {
      if (!raw || raw.length === 0) return;
      const files = Array.from(raw);
      const valid = validate(files);
      if (valid) onFilesSelected(valid);
    },
    [validate, onFilesSelected]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (disabled) return;
      handleFiles(e.dataTransfer.files);
    },
    [disabled, handleFiles]
  );

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  };

  const onDragLeave = () => setIsDragOver(false);

  const onClick = () => {
    if (!disabled) inputRef.current?.click();
  };

  return (
    <div className="w-full">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload images - click or drag and drop"
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onClick();
        }}
        className={[
          "relative flex flex-col items-center justify-center",
          "w-full min-h-64 rounded-2xl border-2 border-dashed",
          "transition-all duration-200",
          disabled
            ? "cursor-not-allowed opacity-50 border-slate-700"
            : isDragOver
            ? "dropzone-active cursor-copy border-cyan-400"
            : "cursor-pointer border-slate-600 hover:border-cyan-500/60 hover:bg-cyan-500/5",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_TYPES.join(",")}
          multiple
          className="hidden"
          disabled={disabled}
          aria-hidden="true"
          onChange={(e) => handleFiles(e.target.files)}
          // Reset input so same files can be re-selected
          onClick={(e) => ((e.target as HTMLInputElement).value = "")}
        />

        <div className="flex flex-col items-center gap-4 px-6 py-8 text-center pointer-events-none select-none">
          <div
            className={[
              "rounded-full p-4 transition-colors duration-200",
              isDragOver
                ? "bg-cyan-500/20 text-cyan-400"
                : "bg-slate-700/60 text-slate-400",
            ].join(" ")}
          >
            {isDragOver ? (
              <ImagePlus className="w-8 h-8" strokeWidth={1.5} />
            ) : (
              <UploadCloud className="w-8 h-8" strokeWidth={1.5} />
            )}
          </div>

          <div>
            <p className="text-lg font-semibold text-slate-200 font-heading">
              {isDragOver ? "Drop your images here" : "Drop images or click to upload"}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Up to {maxFiles} images &middot; JPEG, PNG, WebP, GIF &middot; Max 10 MB each
            </p>
          </div>

          {!isDragOver && (
            <span className="mt-1 inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-700/50 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-slate-500">
              <ImagePlus className="w-4 h-4" />
              Choose Files
            </span>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-amber-400 text-center">
          {error}
        </p>
      )}
    </div>
  );
}
