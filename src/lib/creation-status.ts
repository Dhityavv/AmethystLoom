import type { CreationStatus, UserRole } from "@/types/database";

export function resolveCreationStatus(
  intent: "draft" | "submit",
  role: UserRole | string | null | undefined
): CreationStatus {
  if (intent === "draft") return "draft";
  const canAutoPublish = role === "verified_creator" || role === "admin";
  return canAutoPublish ? "published" : "pending_review";
}
