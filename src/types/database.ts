export type UserRole = "creator" | "verified_creator" | "admin";
export type CreationCategory =
  | "mod"
  | "resourcepack"
  | "addon"
  | "shader"
  | "datapack"
  | "map";
export type McEdition = "java" | "bedrock" | "both";
export type CreationStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "rejected";
export type ReportTargetType = "creation" | "comment";
export type ReportStatus = "open" | "resolved" | "dismissed";

export interface ExternalLink {
  label: string;
  url: string;
  platform: string;
}

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  role: UserRole;
  social_links: Record<string, string>;
  is_suspended: boolean;
  created_at: string;
}

export interface Creation {
  id: string;
  author_id: string;
  slug: string;
  title: string;
  summary: string;
  description_md: string;
  category: CreationCategory;
  edition: McEdition;
  thumbnail_url: string | null;
  tags: string[];
  status: CreationStatus;
  rejection_reason: string | null;
  is_featured: boolean;
  views_count: number;
  clicks_count: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface CreationWithAuthor extends Creation {
  author: Pick<Profile, "id" | "username" | "display_name" | "avatar_url" | "role">;
  versions?: CreationVersion[];
  images?: CreationImage[];
}

export interface CreationImage {
  id: string;
  creation_id: string;
  image_url: string;
  caption: string | null;
  sort_order: number;
}

export interface CreationVersion {
  id: string;
  creation_id: string;
  version_number: string;
  changelog_md: string | null;
  mc_versions: string[];
  loaders: string[];
  external_links: ExternalLink[];
  released_at: string;
}

export interface PublicComment {
  id: string;
  creation_id: string;
  parent_id: string | null;
  author_user_id: string | null;
  guest_name: string | null;
  body: string;
  created_at: string;
  author_username: string | null;
  author_display_name: string | null;
  author_avatar_url: string | null;
  author_role: UserRole | null;
}

export interface CommentNode extends PublicComment {
  replies: CommentNode[];
}

export interface Report {
  id: string;
  target_type: ReportTargetType;
  target_id: string;
  reason: string;
  details: string | null;
  status: ReportStatus;
  created_at: string;
}
