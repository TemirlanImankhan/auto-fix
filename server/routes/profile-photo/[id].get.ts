import { defineHandler, getRouterParam, setHeader, setResponseStatus } from "nitro/h3";
import { getSql } from "../../../src/lib/db";

export default defineHandler(async (event) => {
  const id = getRouterParam(event, "id") ?? "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    setResponseStatus(event, 404); return "";
  }
  const sql = await getSql();
  const rows = await sql<{ image_data: string }>`select image_data from profile_photos where id = ${id} limit 1`;
  if (!rows[0]) { setResponseStatus(event, 404); return ""; }
  setHeader(event, "Content-Type", "image/jpeg");
  setHeader(event, "Cache-Control", "public, max-age=31536000, immutable");
  return Buffer.from(rows[0].image_data.split(",")[1], "base64");
});
