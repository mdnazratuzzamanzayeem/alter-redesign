-- =============================================================================
-- Alter Storage Buckets Bootstrap (Migration 003 — Supabase Only)
-- Creates private-media (drafts/internal) and public-media (published only).
-- All uploads/promotions are performed server-side by Alter's Express API.
-- Skip this file if migrating to Cloudflare R2 / AWS S3 / GCS.
-- =============================================================================

BEGIN;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'storage' AND table_name = 'buckets') THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES
      (
        'private-media',
        'private-media',
        FALSE,
        15728640,
        ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
      ),
      (
        'public-media',
        'public-media',
        TRUE,
        15728640,
        ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
      )
    ON CONFLICT (id) DO UPDATE SET
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;
  END IF;
END $$;

-- Read-only public policy strictly for public-media; zero anon/auth write policies
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'storage' AND table_name = 'objects') THEN
    DROP POLICY IF EXISTS "alter_public_media_read" ON storage.objects;
    CREATE POLICY "alter_public_media_read"
      ON storage.objects
      FOR SELECT
      USING (bucket_id = 'public-media');
  END IF;
END $$;

COMMIT;
