import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: number | string;
  colorClass?: string;
  href?: string;
}

export function StatCard({ title, value, colorClass, href }: StatCardProps) {
  const content = (
    <Card className={cn(href && "transition-all hover:border-primary/30 hover:shadow-md")}>
      <CardContent className="p-6">
        <h3 className="mb-2 font-semibold text-muted-foreground">{title}</h3>
        <p className={cn("text-3xl font-bold", colorClass || "text-primary")}>{value}</p>
      </CardContent>
    </Card>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
