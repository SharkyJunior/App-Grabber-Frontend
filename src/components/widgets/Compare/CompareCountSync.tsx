"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCompareStore } from "@/stores/useCompareStore";

// Держит счётчик в шапке в актуальном состоянии при логине/логауте.
export function CompareCountSync() {
  const authStatus = useAuthStore((s) => s.status);
  const refresh = useCompareStore((s) => s.refresh);
  const clear = useCompareStore((s) => s.clear);

  useEffect(() => {
    if (authStatus === "authenticated") {
      void refresh();
      return;
    }

    if (authStatus === "anonymous") clear();
  }, [authStatus, refresh, clear]);

  return null;
}
