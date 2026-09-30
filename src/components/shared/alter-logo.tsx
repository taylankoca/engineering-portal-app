import Link from "next/link";
import { cn } from "@/lib/utils";

interface AlterLogoProps {
  width?: number;
  height?: number;
  href?: string;
  className?: string;
}

export function AlterLogo({
  height = 40,
  href,
  className,
}: AlterLogoProps) {
  const mark = (
    <span
      className={cn("inline-flex items-center font-semibold tracking-tight text-primary", className)}
      style={{ fontSize: Math.max(16, Math.round(height * 0.42)) }}
    >
      Engineering Portal
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex shrink-0">
        {mark}
      </Link>
    );
  }

  return mark;
}
