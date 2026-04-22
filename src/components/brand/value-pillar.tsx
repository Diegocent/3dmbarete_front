type Props = {
  index: number;
  title: string;
  children: React.ReactNode;
};

export function ValuePillar({ index, title, children }: Props) {
  return (
    <div className="flex gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition-colors hover:border-primary/20">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-sm"
        aria-hidden
      >
        {index}
      </span>
      <div>
        <h2 className="font-semibold text-foreground">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}
