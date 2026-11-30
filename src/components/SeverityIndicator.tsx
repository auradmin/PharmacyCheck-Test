import { AlertTriangle, CheckCircle2, Info, OctagonAlert } from "lucide-react";
import type { HighestSeverity, SeverityLevel } from "../types/pharmacology";

interface SeverityIndicatorProps {
  severity: SeverityLevel | HighestSeverity;
  size?: "sm" | "md";
}

export function SeverityIndicator({ severity, size = "sm" }: SeverityIndicatorProps) {
  const iconSize = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  const textSize = size === "md" ? "text-sm font-bold" : "text-xs font-bold";

  if (severity === "Nghiêm trọng") {
    return (
      <span className={`inline-flex items-center gap-1.5 text-rose-700 whitespace-nowrap ${textSize}`}>
        <OctagonAlert className={`${iconSize} text-rose-600 shrink-0`} aria-hidden="true" />
        <span>Nghiêm trọng</span>
      </span>
    );
  }

  if (severity === "Trung bình") {
    return (
      <span className={`inline-flex items-center gap-1.5 text-amber-800 whitespace-nowrap ${textSize}`}>
        <AlertTriangle className={`${iconSize} text-amber-600 shrink-0`} aria-hidden="true" />
        <span>Trung bình</span>
      </span>
    );
  }

  if (severity === "Nhẹ") {
    return (
      <span className={`inline-flex items-center gap-1.5 text-sky-800 whitespace-nowrap ${textSize}`}>
        <Info className={`${iconSize} text-sky-600 shrink-0`} aria-hidden="true" />
        <span>Nhẹ</span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 text-emerald-800 whitespace-nowrap ${textSize}`}>
      <CheckCircle2 className={`${iconSize} text-emerald-600 shrink-0`} aria-hidden="true" />
      <span>Không phát hiện</span>
    </span>
  );
}
