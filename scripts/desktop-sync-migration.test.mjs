import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

test("desktop sync migration makes report imports idempotent per account", async () => {
  const db = new PGlite();
  try {
    await db.waitReady;
    await db.exec("create table diagnoses (id serial primary key, user_id text not null)");
    await db.exec(await readFile(new URL("../migrations/0007_desktop_sync.sql", import.meta.url), "utf8"));
    const syncId = "8e3c6b45-2da0-4c0d-944e-785e190a0d4d";
    const insert = `
      insert into diagnoses (user_id, desktop_sync_id) values ($1, $2)
      on conflict (user_id, desktop_sync_id) do nothing
    `;
    await db.query(insert, ["user-a", syncId]);
    await db.query(insert, ["user-a", syncId]);
    await db.query(insert, ["user-b", syncId]);
    const rows = await db.query("select user_id from diagnoses order by user_id");
    assert.deepEqual(rows.rows.map((row) => row.user_id), ["user-a", "user-b"]);
  } finally {
    await db.close();
  }
});
