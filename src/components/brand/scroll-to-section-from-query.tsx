"use client";

import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const SECTION_IDS: Record<string, string> = {
  asistencia: "asistencia-tecnica",
};

export function ScrollToSectionFromQuery() {
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const key = searchParams.get("seccion");
    if (!key) return;
    const id = SECTION_IDS[key];
    if (!id) return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [searchParams]);

  return null;
}
