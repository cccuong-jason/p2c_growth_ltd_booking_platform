import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionBadgeProps {
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
  size?: "default" | "lg" | "sm";
}

export function SectionBadge({ icon: Icon, children, className, size = "default" }: SectionBadgeProps) {
  const sizeClass = {
    sm: "min-h-9 px-4 py-1.5 mb-5 text-[11px]",
    default: "min-h-11 px-5 py-2 mb-4 text-[11px]",
    lg: "min-h-12 px-6 py-2.5 mb-5 text-xs",
  }[size];

  return (
    <div className={cn(
      "inline-flex items-center justify-center gap-2 rounded-full border border-ocean/10 bg-ocean/5 text-ocean shadow-sm backdrop-blur-sm",
      sizeClass,
      className
    )}>
      {Icon && <Icon className={cn(size === "sm" ? "h-4 w-4" : "h-5 w-5", "shrink-0 text-current")} aria-hidden="true" />}
      <span className={cn(
        "font-black text-current uppercase tracking-[0.2em]"
      )}>
        {children}
      </span>
    </div>
  );
}
