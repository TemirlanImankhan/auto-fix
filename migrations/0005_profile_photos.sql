CREATE TABLE IF NOT EXISTS profile_photos (
  id text PRIMARY KEY,
  image_data text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
