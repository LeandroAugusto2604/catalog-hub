ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS video_urls text[] NOT NULL DEFAULT '{}'::text[];

UPDATE public.products
SET video_urls = ARRAY[video_url]
WHERE video_url IS NOT NULL
  AND video_url <> ''
  AND cardinality(video_urls) = 0;