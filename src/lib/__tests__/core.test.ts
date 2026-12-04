import { describe, it, expect } from "vitest";
import {
  createCommentSchema,
  httpsUrlSchema,
  isReservedGuestName,
  versionPayloadSchema,
} from "@/lib/validators";
import { buildCommentTree } from "@/lib/comments-tree";
import { hashIp } from "@/lib/rate-limit";
import { resolveCreationStatus } from "@/lib/creation-status";
import type { PublicComment } from "@/types/database";

describe("validators", () => {
  it("accepts valid HTTPS external URLs and rejects http or javascript URIs", () => {
    expect(httpsUrlSchema.safeParse("https://modrinth.com/mod/test").success).toBe(true);
    expect(httpsUrlSchema.safeParse("http://modrinth.com/mod/test").success).toBe(false);
    expect(httpsUrlSchema.safeParse("javascript:alert(1)").success).toBe(false);
  });

  it("rejects guest comments when honeypot is filled", () => {
    const res = createCommentSchema.safeParse({
      creationId: "11111111-1111-4111-8111-111111111111",
      guestName: "Steve",
      body: "Great shader pack!",
      honeypot: "http://spam.example",
      turnstileToken: "token",
    });
    expect(res.success).toBe(false);
  });

  it("detects reserved guest names case-insensitively", () => {
    expect(isReservedGuestName("Admin")).toBe(true);
    expect(isReservedGuestName("  creator ")).toBe(true);
    expect(isReservedGuestName("AlexMC")).toBe(false);
  });

  it("validates version payload with at least one HTTPS external link", () => {
    const ok = versionPayloadSchema.safeParse({
      version_number: "1.2.0",
      mc_versions: ["1.21.1"],
      loaders: ["Fabric"],
      external_links: [
        { label: "Modrinth", platform: "modrinth", url: "https://modrinth.com/mod/amethyst" },
      ],
    });
    expect(ok.success).toBe(true);
  });
});

describe("buildCommentTree", () => {
  it("nests replies under their parent comments", () => {
    const flat: PublicComment[] = [
      {
        id: "c1",
        creation_id: "cr1",
        parent_id: null,
        author_user_id: null,
        guest_name: "Alex",
        body: "Awesome mod!",
        created_at: "2026-12-01T10:00:00Z",
        author_username: null,
        author_display_name: null,
        author_avatar_url: null,
        author_role: null,
      },
      {
        id: "c2",
        creation_id: "cr1",
        parent_id: "c1",
        author_user_id: "u1",
        guest_name: null,
        body: "Thank you!",
        created_at: "2026-12-01T10:05:00Z",
        author_username: "studio",
        author_display_name: "Amethyst Studio",
        author_avatar_url: null,
        author_role: "admin",
      },
    ];

    const tree = buildCommentTree(flat);
    expect(tree).toHaveLength(1);
    expect(tree[0].id).toBe("c1");
    expect(tree[0].replies).toHaveLength(1);
    expect(tree[0].replies[0].author_role).toBe("admin");
  });
});

describe("rate-limit", () => {
  it("hashes IP deterministically with the same salt and differs with another salt", () => {
    const h1 = hashIp("203.0.113.5", "salt-a");
    const h2 = hashIp("203.0.113.5", "salt-a");
    const h3 = hashIp("203.0.113.5", "salt-b");
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
    expect(h1).toHaveLength(64);
  });
});

describe("resolveCreationStatus", () => {
  it("keeps drafts as draft regardless of role", () => {
    expect(resolveCreationStatus("draft", "admin")).toBe("draft");
    expect(resolveCreationStatus("draft", "creator")).toBe("draft");
  });

  it("auto-publishes for verified_creator and admin, queues regular creators", () => {
    expect(resolveCreationStatus("submit", "admin")).toBe("published");
    expect(resolveCreationStatus("submit", "verified_creator")).toBe("published");
    expect(resolveCreationStatus("submit", "creator")).toBe("pending_review");
  });
});
