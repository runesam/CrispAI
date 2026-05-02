"use client";

import { Sparkles, Loader2 } from "lucide-react";

interface EnhanceButtonProps {
  count: number;
  loading: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export default function EnhanceButton({
  count,
  loading,
  onClick,
  disabled = false,
}: EnhanceButtonProps) {
  const isDisabled = disabled || loading || count === 0;

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      aria-label={loading ? "Enhancing images..." : `Enhance ${count} image${count !== 1 ? "s" : ""}`}
      className={[
        "relative inline-flex items-center justify-center gap-3",
        "w-full sm:w-auto min-w-52 rounded-xl px-8 py-4",
        "text-base font-semibold font-heading tracking-wide",
        "transition-all duration-200",
        isDisabled
          ? "cursor-not-allowed bg-slate-700 text-slate-500"
          : "cursor-pointer bg-green-500 text-white hover:bg-green-400 glow-green active:scale-95",
      ].join(" ")}
    >
      {loading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Enhancing{count > 1 ? ` ${count} Images` : ""}...</span>
        </>
      ) : (
        <>
          <Sparkles className="w-5 h-5" />
          <span>
            {count === 0
              ? "Select Images First"
              : `Enhance ${count} Image${count !== 1 ? "s" : ""}`}
          </span>
        </>
      )}
    </button>
  );
}
