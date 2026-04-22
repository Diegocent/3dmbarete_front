"use client";

import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type ComboboxOption = {
  value: string;
  label: string;
};

type Props = {
  options: ComboboxOption[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  id?: string;
};

export function Combobox({ options, value, onValueChange, placeholder = "Seleccionar…", className, id }: Props) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selectedLabel = options.find((o) => o.value === value)?.label ?? placeholder;

  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  React.useEffect(() => {
    if (!open) setSearch("");
  }, [open]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
          !value || value === options[0]?.value ? "text-muted-foreground" : "text-foreground",
        )}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </button>

      {open && (
        <div
          className="absolute left-0 top-[calc(100%+4px)] z-[100] w-full min-w-[200px] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-lg"
          style={{ backgroundColor: "hsl(var(--popover))" }}
        >
          <CommandPrimitive shouldFilter={false} className="w-full">
            <div className="flex items-center border-b px-3">
              <CommandPrimitive.Input
                value={search}
                onValueChange={setSearch}
                placeholder="Escribí para filtrar…"
                className="flex h-9 w-full bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
                autoFocus
              />
            </div>
            <CommandPrimitive.List className="max-h-[220px] overflow-y-auto p-1">
              <CommandPrimitive.Empty className="py-4 text-center text-sm text-muted-foreground">
                Sin resultados.
              </CommandPrimitive.Empty>
              {options
                .filter((o) => {
                  if (!search) return true;
                  return o.label.toLowerCase().includes(search.toLowerCase());
                })
                .map((o) => (
                  <CommandPrimitive.Item
                    key={o.value}
                    value={o.value}
                    onSelect={() => {
                      onValueChange(o.value);
                      setOpen(false);
                    }}
                    className={cn(
                      "relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
                      "hover:bg-accent hover:text-accent-foreground",
                      "data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground",
                    )}
                  >
                    <Check className={cn("mr-2 h-4 w-4 shrink-0", value === o.value ? "opacity-100" : "opacity-0")} />
                    <span className="truncate">{o.label}</span>
                  </CommandPrimitive.Item>
                ))}
            </CommandPrimitive.List>
          </CommandPrimitive>
        </div>
      )}
    </div>
  );
}
