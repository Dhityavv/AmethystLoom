"use client";

import { useEffect } from "react";

export function ViewTracker({ creationId }: { creationId: string }) {
  useEffect(() => {
    fetch(`/api/creations/${creationId}/view`, { method: "POST" }).catch(
      () => {}
    );
  }, [creationId]);

  return null;
}
