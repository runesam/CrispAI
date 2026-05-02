"use client";

import Image from "next/image";
import { X } from "lucide-react";

interface ImagePreviewGridProps {
  files: File[];
  previews: string[];
  onRemove: (index: number) => void;
  disabled?: boolean;
}

export default function ImagePreviewGrid({
  files,
  previews,
  onRemove,
  disabled = false,
}: ImagePreviewGridProps) {
  if (files.length === 0) return null;

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="w-full">
      <p className="mb-3 text-sm font-medium text-slate-400">
        {files.length} image{files.length > 1 ? "s" : ""} selected
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {files.map((file, i) => (
          <div
            key={`${file.name}-${i}`}
            className="group relative rounded-xl overflow-hidden border border-slate-700 bg-slate-800 aspect-square"
          >
            {previews[i] && (
              <Image
                src={previews[i]}
                alt={file.name}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 20vw"
              />
            )}

            {/* Overlay with file info */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <div className="absolute bottom-0 left-0 right-0 p-2">
                <p className="text-xs text-white truncate font-medium">{file.name}</p>
                <p className="text-xs text-slate-300">{formatSize(file.size)}</p>
              </div>
            </div>

            {/* Remove button */}
            {!disabled && (
              <button
                onClick={() => onRemove(i)}
                aria-label={`Remove ${file.name}`}
                className="absolute top-1.5 right-1.5 rounded-full bg-black/60 p-1 text-slate-300
                           opacity-0 group-hover:opacity-100 transition-all duration-200
                           hover:bg-red-500/80 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
