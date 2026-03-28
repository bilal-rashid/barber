interface QueuePeopleProps {
  count: number;
  size?: "sm" | "lg";
}

const PERSON_PATH =
  "M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z";

export default function QueuePeople({ count, size = "lg" }: QueuePeopleProps) {
  if (count <= 0) return null;

  const maxIcons = size === "sm" ? 8 : 12;
  const iconSize = size === "sm" ? "h-5 w-5" : "h-6 w-6";
  const gap = size === "sm" ? "gap-1" : "gap-1.5";
  const padding = size === "sm" ? "p-0.5" : "p-1";

  const visible = Math.min(count, maxIcons);
  const overflow = count - visible;

  return (
    <div className={`flex flex-wrap items-center ${size === "lg" ? "justify-center" : ""} ${gap}`}>
      {Array.from({ length: visible }, (_, i) => (
        <div
          key={i}
          title={`Person ${i + 1}`}
          className={`rounded-lg bg-amber-50 ${padding} text-amber-500 ring-1 ring-inset ring-amber-200 transition-all duration-300`}
        >
          <svg
            className={iconSize}
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            fill="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={PERSON_PATH} />
          </svg>
        </div>
      ))}
      {overflow > 0 && (
        <span className="ml-1 rounded-lg bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-600 ring-1 ring-inset ring-amber-200">
          +{overflow}
        </span>
      )}
    </div>
  );
}
