"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Star } from "lucide-react";

interface AdminReviewActionsProps {
  creationId: string;
  isFeatured: boolean;
}

export function AdminReviewActions({
  creationId,
  isFeatured,
}: AdminReviewActionsProps) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendAction(
    action: "approve" | "reject" | "feature" | "unfeature"
  ) {
    setLoading(true);
    await fetch(`/api/admin/creations/${creationId}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, rejectionReason: reason }),
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={loading}
        onClick={() => sendAction("approve")}
        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
      >
        <Check className="h-3.5 w-3.5" />
        Approve
      </button>

      <input
        type="text"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Rejection reason..."
        className="rounded-lg border border-[#27203f] bg-[#0b0914] px-2.5 py-1.5 text-xs text-slate-100"
      />

      <button
        type="button"
        disabled={loading}
        onClick={() => sendAction("reject")}
        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
      >
        <X className="h-3.5 w-3.5" />
        Reject
      </button>

      <button
        type="button"
        disabled={loading}
        onClick={() => sendAction(isFeatured ? "unfeature" : "feature")}
        className="inline-flex items-center gap-1 rounded-lg border border-[#27203f] bg-[#1c1730] px-3 py-1.5 text-xs font-medium text-purple-300 hover:border-purple-500/50 disabled:opacity-50"
      >
        <Star className="h-3.5 w-3.5" />
        {isFeatured ? "Unfeature" : "Feature"}
      </button>
    </div>
  );
}
