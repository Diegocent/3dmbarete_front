"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { resolveProductImageSrc } from "@/lib/product-images";
import { searchApiUrl } from "@/lib/catalog-api";
import { Input } from "@/components/ui/input";

type SearchResult = {
  id: string;
  name: string;
  slug: string;
  thumb: string;
};

export function SearchBar({ className, compact }: { className?: string; compact?: boolean }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const doSearch = useCallback((q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    startTransition(() => {
      fetch(searchApiUrl(q))
        .then((r) => r.json())
        .then((data: { results: SearchResult[] }) => setResults(data.results ?? []))
        .catch(() => setResults([]));
    });
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(query), 300);
    return () => clearTimeout(debounceRef.current);
  }, [query, doSearch]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const goToProduct = (r: SearchResult) => {
    setOpen(false);
    setQuery("");
    navigate(`/productos?buscar=${encodeURIComponent(r.name)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      setOpen(false);
      navigate(`/productos?buscar=${encodeURIComponent(query.trim())}`);
      setQuery("");
    }
  };

  return (
    <div ref={ref} className={cn("relative w-full min-w-0", className)}>
      <form onSubmit={handleSubmit} className="relative">
        <Search
          className={cn(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
            compact ? "left-2 h-3.5 w-3.5" : "left-3 h-4 w-4",
          )}
        />
        <Input
          type="search"
          placeholder={compact ? "Buscar…" : "Buscar productos..."}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => query.length >= 2 && setOpen(true)}
          className={cn(compact ? "h-8 pl-8 pr-2 text-sm" : "pl-9 pr-3")}
        />
      </form>

      {open && results.length > 0 && (
        <ul
          className="absolute top-full z-50 mt-1 w-full overflow-hidden rounded-lg border bg-popover shadow-lg"
          style={{ backgroundColor: "hsl(var(--popover))" }}
        >
          {results.map((r) => {
            const thumb = resolveProductImageSrc(r.thumb);
            return (
              <li key={r.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-accent"
                  onClick={() => goToProduct(r)}
                >
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-border/80 bg-muted">
                    <img src={thumb} alt="" className="h-full w-full object-cover" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-medium leading-snug">{r.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {open && query.length >= 2 && results.length === 0 && (
        <div className="absolute top-full z-50 mt-1 w-full rounded-lg border bg-popover p-4 text-center text-sm text-muted-foreground shadow-lg">
          No se encontraron productos.
        </div>
      )}
    </div>
  );
}
