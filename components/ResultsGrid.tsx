import ResultCard, { type ResultData } from "./ResultCard";

interface ResultsGridProps {
  results: ResultData[];
}

export default function ResultsGrid({ results }: ResultsGridProps) {
  if (results.length === 0) return null;

  return (
    <div className="w-full">
      <h2 className="mb-6 text-xl font-semibold font-heading text-slate-200">
        {results.every((r) => r.status !== "processing") ? (
          <>
            Results{" "}
            <span className="text-green-400">
              ({results.filter((r) => r.status === "done").length}/{results.length} enhanced)
            </span>
          </>
        ) : (
          <span className="pulse-glow text-cyan-400">Enhancing your images...</span>
        )}
      </h2>
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        {results.map((result) => (
          <ResultCard key={`result-${result.index}`} result={result} />
        ))}
      </div>
    </div>
  );
}
