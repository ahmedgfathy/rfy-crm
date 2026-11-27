const TONES = {
  neutral: "bg-gray-100 text-gray-700",
  info: "bg-blue-50 text-blue-700",
  warning: "bg-amber-50 text-amber-800",
  success: "bg-green-50 text-green-700",
  danger: "bg-red-50 text-red-700",
} as const;

export type BadgeTone = keyof typeof TONES;

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: BadgeTone;
}) {
  return (
    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${TONES[tone]}`}>
      {label}
    </span>
  );
}
