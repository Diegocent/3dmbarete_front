import { SITE_CONTENT_MAX } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  narrow?: boolean;
  className?: string;
};

export function PageShell({ children, narrow, className }: Props) {
  return (
    <div
      className={cn(
        SITE_CONTENT_MAX,
        "py-10 sm:py-12",
        narrow && "max-w-3xl",
        className,
      )}
    >
      {children}
    </div>
  );
}
