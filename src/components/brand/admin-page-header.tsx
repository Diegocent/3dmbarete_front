import { cn } from "@/lib/utils";

type Props = {
  title: string;
  description: string;
  className?: string;
};

export function AdminPageHeader({ title, description, className }: Props) {
  return (
    <div className={cn("border-b border-primary/10 pb-6", className)}>
      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-primary">Panel administrador</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
