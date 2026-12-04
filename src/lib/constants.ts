import type { CreationCategory, McEdition } from "@/types/database";

export const CATEGORIES: { value: CreationCategory; label: string }[] = [
  { value: "mod", label: "Mod" },
  { value: "resourcepack", label: "Resource Pack" },
  { value: "addon", label: "Addon" },
  { value: "shader", label: "Shader" },
  { value: "datapack", label: "Data Pack" },
  { value: "map", label: "Map / World" },
];

export const EDITIONS: { value: McEdition; label: string }[] = [
  { value: "java", label: "Java Edition" },
  { value: "bedrock", label: "Bedrock Edition" },
  { value: "both", label: "Java & Bedrock" },
];

export const LOADERS = [
  "Fabric",
  "Forge",
  "NeoForge",
  "Quilt",
  "OptiFine",
  "Iris",
  "Bedrock Behavior",
  "Vanilla",
] as const;

export const MC_VERSIONS = [
  "1.21.4",
  "1.21.1",
  "1.21",
  "1.20.6",
  "1.20.4",
  "1.20.1",
  "1.19.4",
  "1.19.2",
  "1.18.2",
  "1.16.5",
] as const;

export const RESERVED_GUEST_NAMES = new Set([
  "admin",
  "administrator",
  "moderator",
  "mod",
  "creator",
  "amethystloom",
  "system",
  "staff",
  "owner",
]);
