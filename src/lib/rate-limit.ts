import crypto from "crypto";

export function hashIp(ip: string, salt = process.env.COMMENT_IP_SALT): string {
  const effectiveSalt = salt || "amethyst-loom-default-dev-salt";
  return crypto.createHmac("sha256", effectiveSalt).update(ip).digest("hex");
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip") || "127.0.0.1";
}
