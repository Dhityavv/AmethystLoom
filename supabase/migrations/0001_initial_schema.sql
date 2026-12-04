-- AmethystLoom Initial Schema, RLS Policies, RPCs & Storage

-- 1. Enums
CREATE TYPE public.user_role AS ENUM ('creator', 'verified_creator', 'admin');
CREATE TYPE public.creation_category AS ENUM ('mod', 'resourcepack', 'addon', 'shader', 'datapack', 'map');
CREATE TYPE public.mc_edition AS ENUM ('java', 'bedrock', 'both');
CREATE TYPE public.creation_status AS ENUM ('draft', 'pending_review', 'published', 'rejected');
CREATE TYPE public.report_target_type AS ENUM ('creation', 'comment');
CREATE TYPE public.report_status AS ENUM ('open', 'resolved', 'dismissed');

-- 2. Profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  display_name text NOT NULL,
  avatar_url text,
  bio text,
  role public.user_role NOT NULL DEFAULT 'creator',
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_suspended boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Creations
CREATE TABLE public.creations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  summary text NOT NULL,
  description_md text NOT NULL,
  category public.creation_category NOT NULL,
  edition public.mc_edition NOT NULL,
  thumbnail_url text,
  tags text[] NOT NULL DEFAULT '{}',
  status public.creation_status NOT NULL DEFAULT 'draft',
  rejection_reason text,
  is_featured boolean NOT NULL DEFAULT false,
  views_count bigint NOT NULL DEFAULT 0,
  clicks_count bigint NOT NULL DEFAULT 0,
  search_vector tsvector GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(summary, ''))
  ) STORED,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);

CREATE INDEX idx_creations_status_published ON public.creations (status, published_at DESC);
CREATE INDEX idx_creations_category ON public.creations (category);
CREATE INDEX idx_creations_edition ON public.creations (edition);
CREATE INDEX idx_creations_tags ON public.creations USING GIN (tags);
CREATE INDEX idx_creations_search ON public.creations USING GIN (search_vector);

-- 4. Creation Images
CREATE TABLE public.creation_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creation_id uuid NOT NULL REFERENCES public.creations(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  caption text,
  sort_order int NOT NULL DEFAULT 0
);

CREATE INDEX idx_creation_images_creation ON public.creation_images (creation_id, sort_order);

-- 5. Creation Versions
CREATE TABLE public.creation_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creation_id uuid NOT NULL REFERENCES public.creations(id) ON DELETE CASCADE,
  version_number text NOT NULL,
  changelog_md text,
  mc_versions text[] NOT NULL DEFAULT '{}',
  loaders text[] NOT NULL DEFAULT '{}',
  external_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  released_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_creation_versions_creation ON public.creation_versions (creation_id, released_at DESC);
CREATE INDEX idx_creation_versions_mc ON public.creation_versions USING GIN (mc_versions);
CREATE INDEX idx_creation_versions_loaders ON public.creation_versions USING GIN (loaders);

-- 6. Comments (No-login guest + optional logged-in creator/admin badge)
CREATE TABLE public.comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creation_id uuid NOT NULL REFERENCES public.creations(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES public.comments(id) ON DELETE CASCADE,
  author_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  guest_name text,
  body text NOT NULL,
  ip_hash text NOT NULL,
  is_deleted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT comments_author_check CHECK (author_user_id IS NOT NULL OR guest_name IS NOT NULL)
);

CREATE INDEX idx_comments_creation_created ON public.comments (creation_id, created_at ASC);
CREATE INDEX idx_comments_ip_hash_created ON public.comments (ip_hash, created_at DESC);

-- Safe public view excluding ip_hash
CREATE VIEW public.public_comments AS
SELECT
  c.id,
  c.creation_id,
  c.parent_id,
  c.author_user_id,
  c.guest_name,
  c.body,
  c.created_at,
  p.username AS author_username,
  p.display_name AS author_display_name,
  p.avatar_url AS author_avatar_url,
  p.role AS author_role
FROM public.comments c
LEFT JOIN public.profiles p ON p.id = c.author_user_id
WHERE c.is_deleted = false;

-- 7. Reports
CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type public.report_target_type NOT NULL,
  target_id uuid NOT NULL,
  reason text NOT NULL,
  details text,
  status public.report_status NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Helper Functions & Triggers
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_creations_updated
  BEFORE UPDATE ON public.creations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  base_username text;
  final_username text;
BEGIN
  base_username := lower(regexp_replace(
    coalesce(NEW.raw_user_meta_data->>'user_name', NEW.raw_user_meta_data->>'preferred_username', split_part(NEW.email, '@', 1), 'creator'),
    '[^a-z0-9_]', '', 'g'
  ));
  IF length(base_username) < 3 THEN
    base_username := 'creator';
  END IF;
  final_username := base_username || '_' || substr(replace(NEW.id::text, '-', ''), 1, 6);

  INSERT INTO public.profiles (id, username, display_name, avatar_url)
  VALUES (
    NEW.id,
    final_username,
    coalesce(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', base_username),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.is_admin(uid uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = uid AND role = 'admin' AND is_suspended = false
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.increment_creation_views(p_creation_id uuid)
RETURNS void AS $$
  UPDATE public.creations
  SET views_count = views_count + 1
  WHERE id = p_creation_id AND status = 'published';
$$ LANGUAGE sql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.increment_creation_clicks(p_creation_id uuid)
RETURNS void AS $$
  UPDATE public.creations
  SET clicks_count = clicks_count + 1
  WHERE id = p_creation_id AND status = 'published';
$$ LANGUAGE sql SECURITY DEFINER;

-- 9. Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creation_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creation_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Profiles are publicly readable"
  ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE USING (public.is_admin(auth.uid()));

-- Creations policies
CREATE POLICY "Published creations are publicly readable"
  ON public.creations FOR SELECT
  USING (status = 'published' OR author_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Creators can insert own creations"
  ON public.creations FOR INSERT
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Creators can update own creations"
  ON public.creations FOR UPDATE
  USING (author_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Creators or admins can delete own creations"
  ON public.creations FOR DELETE
  USING (author_id = auth.uid() OR public.is_admin(auth.uid()));

-- Creation Images policies
CREATE POLICY "Creation images follow creation visibility"
  ON public.creation_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.creations c
      WHERE c.id = creation_id AND (c.status = 'published' OR c.author_id = auth.uid() OR public.is_admin(auth.uid()))
    )
  );

CREATE POLICY "Creators can manage own creation images"
  ON public.creation_images FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.creations c
      WHERE c.id = creation_id AND (c.author_id = auth.uid() OR public.is_admin(auth.uid()))
    )
  );

-- Creation Versions policies
CREATE POLICY "Creation versions follow creation visibility"
  ON public.creation_versions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.creations c
      WHERE c.id = creation_id AND (c.status = 'published' OR c.author_id = auth.uid() OR public.is_admin(auth.uid()))
    )
  );

CREATE POLICY "Creators can manage own creation versions"
  ON public.creation_versions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.creations c
      WHERE c.id = creation_id AND (c.author_id = auth.uid() OR public.is_admin(auth.uid()))
    )
  );

-- Comments policies (direct inserts go via service role in Next.js API after Turnstile + rate limit)
CREATE POLICY "Non-deleted comments on published creations are readable"
  ON public.comments FOR SELECT
  USING (
    is_deleted = false AND EXISTS (
      SELECT 1 FROM public.creations c WHERE c.id = creation_id AND c.status = 'published'
    )
  );

CREATE POLICY "Creation authors and admins can soft-delete comments"
  ON public.comments FOR UPDATE
  USING (
    public.is_admin(auth.uid()) OR EXISTS (
      SELECT 1 FROM public.creations c WHERE c.id = creation_id AND c.author_id = auth.uid()
    )
  );

-- Reports policies (inserts via API; admins read/update)
CREATE POLICY "Admins can view and manage reports"
  ON public.reports FOR ALL
  USING (public.is_admin(auth.uid()));

-- 10. Storage Buckets
INSERT INTO storage.buckets (id, name, public)
VALUES ('creations-media', 'creations-media', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for creations-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'creations-media');

CREATE POLICY "Authenticated users upload to own folder in creations-media"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'creations-media'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete own files in creations-media"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'creations-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Public read access for avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated users upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
