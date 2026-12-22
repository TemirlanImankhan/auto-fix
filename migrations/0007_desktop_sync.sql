alter table diagnoses
  add column if not exists desktop_sync_id uuid;

create unique index if not exists diagnoses_user_desktop_sync_unique
  on diagnoses (user_id, desktop_sync_id);
