import { z } from "zod";
import { RESERVED_GUEST_NAMES } from "./constants";

export const httpsUrlSchema = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .refine((val) => {
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "Only HTTPS external links are allowed");

export const externalLinkSchema = z.object({
  label: z.string().trim().min(1).max(40),
  platform: z.string().trim().min(1).max(30),
  url: httpsUrlSchema,
});

export const createCommentSchema = z.object({
  creationId: z.string().uuid(),
  parentId: z.string().uuid().nullable().optional(),
  guestName: z.string().trim().min(2).max(32).optional(),
  body: z.string().trim().min(1, "Comment cannot be empty").max(1000),
  honeypot: z.string().max(0, "Invalid submission").optional().default(""),
  turnstileToken: z.string().min(1, "Verification required"),
});

export function isReservedGuestName(name: string): boolean {
  return RESERVED_GUEST_NAMES.has(name.trim().toLowerCase());
}

export const creationPayloadSchema = z.object({
  title: z.string().trim().min(3).max(100),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  summary: z.string().trim().min(10).max(240),
  description_md: z.string().trim().min(20).max(25000),
  category: z.enum(["mod", "resourcepack", "addon", "shader", "datapack", "map"]),
  edition: z.enum(["java", "bedrock", "both"]),
  thumbnail_url: httpsUrlSchema.nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(24)).max(8),
  intent: z.enum(["draft", "submit"]).default("submit"),
});

export const versionPayloadSchema = z.object({
  version_number: z.string().trim().min(1).max(32),
  changelog_md: z.string().trim().max(5000).optional().default(""),
  mc_versions: z.array(z.string().trim().min(1).max(20)).min(1),
  loaders: z.array(z.string().trim().min(1).max(30)).min(1),
  external_links: z.array(externalLinkSchema).min(1).max(6),
});

export const reportPayloadSchema = z.object({
  targetType: z.enum(["creation", "comment"]),
  targetId: z.string().uuid(),
  reason: z.string().trim().min(3).max(100),
  details: z.string().trim().max(1000).optional().default(""),
  turnstileToken: z.string().min(1),
});
