import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  description: string;
  href: string;
  cta: string;
  icon: LucideIcon;
  className?: string;
};

export function SectionTeaser({ title, description, href, cta, icon: Icon, className }: Props) {
  return (
    <Card className={cn("teaser-card h-full rounded-xl pl-4", className)}>
      <CardHeader className="pb-2 pl-2 pt-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground/60" aria-hidden />
        </div>
        <CardTitle className="text-lg font-semibold tracking-tight">{title}</CardTitle>
        <CardDescription className="text-pretty leading-relaxed text-muted-foreground">{description}</CardDescription>
      </CardHeader>
      <CardContent className="pb-5 pl-2">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="border-primary/20 text-primary hover:bg-primary hover:text-primary-foreground"
        >
          <Link to={href}>{cta}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
