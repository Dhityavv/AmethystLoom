"use client";

import { useCallback, useState } from "react";
import { Flag, X } from "lucide-react";
import { TurnstileWidget } from "./TurnstileWidget";

interface ReportModalProps {
  targetType: "creation" | "comment";
  targetId: string;
}

export function ReportModal({ targetType, targetId }: ReportModalProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("Broken download link");
  const [details, setDetails] = useState("");
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );

  const handleVerify = useCallback((t: string) => setToken(t), []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setStatus("sending");

    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType,
        targetId,
        reason,
        details,
        turnstileToken: token,
      }),
    });

    if (res.ok) {
      setStatus("sent");
    } else {
      setStatus("error");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#27203f] bg-[#141122] px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
      >
        <Flag className="h-3.5 w-3.5" />
        Report an issue
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-[#27203f] bg-[#141122] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-100">
                Report Content
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {status === "sent" ? (
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <p>Thank you. Your report has been submitted for review.</p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setStatus("idle");
                  }}
                  className="rounded-lg bg-[#9d4edd] px-4 py-2 text-xs font-semibold text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Reason
                  </label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="Broken download link">
                      Broken download link
                    </option>
                    <option value="Malicious or unsafe link">
                      Malicious or unsafe link
                    </option>
                    <option value="Copyright / stolen work">
                      Copyright / stolen work
                    </option>
                    <option value="Spam or inappropriate content">
                      Spam or inappropriate content
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Details (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] p-2.5 text-sm text-slate-100"
                  />
                </div>

                <TurnstileWidget onVerify={handleVerify} />

                {status === "error" && (
                  <p className="text-xs text-rose-400">
                    Could not submit report. Please verify and try again.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "sending" || !token}
                  className="w-full rounded-lg bg-[#9d4edd] py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {status === "sending" ? "Submitting..." : "Submit Report"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
