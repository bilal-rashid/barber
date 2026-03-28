interface ChairMapProps {
  totalChairs: number;
  occupiedChairs: number;
  size?: "sm" | "lg";
}

const CHAIR_PATH =
  "M7 18v-2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2v2m-10 0h10M7 18H5v2m12-2h2v2";

export default function ChairMap({ totalChairs, occupiedChairs, size = "sm" }: ChairMapProps) {
  const iconSize = size === "lg" ? "h-8 w-8" : "h-5 w-5";
  const gap = size === "lg" ? "gap-2" : "gap-1.5";

  return (
    <div className={`flex flex-wrap items-center ${gap}`}>
      {Array.from({ length: totalChairs }, (_, i) => {
        const occupied = i < occupiedChairs;
        return (
          <div
            key={i}
            title={occupied ? `Chair ${i + 1} — Occupied` : `Chair ${i + 1} — Free`}
            className={`rounded-lg p-1 transition-colors duration-300 ${
              occupied
                ? "bg-indigo-100 text-indigo-600"
                : "bg-white text-gray-400 ring-1 ring-inset ring-gray-200"
            }`}
          >
            <svg
              className={iconSize}
              viewBox="0 0 24 24"
              strokeWidth={occupied ? 2 : 1.5}
              stroke="currentColor"
              fill={occupied ? "currentColor" : "none"}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={CHAIR_PATH} />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
