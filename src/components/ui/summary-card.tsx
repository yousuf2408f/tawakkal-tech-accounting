import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SummaryCardProps {
  title: string;
  value: React.ReactNode;
  valueClassName?: string;
  className?: string;
}

export function SummaryCard({
  title,
  value,
  valueClassName,
  className,
}: SummaryCardProps) {
  return (
    <Card glass className={cn("interactive-card", className)}>
      <CardHeader className="pb-1 tab:pb-2">
        <CardTitle className="text-xs font-medium text-zinc-500 tab:text-sm">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p
          className={cn(
            "truncate text-xl font-bold tab:text-2xl",
            valueClassName
          )}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  );
}
