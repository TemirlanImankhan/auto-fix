import { defineHandler, setResponseStatus } from "nitro/h3";
import { getSql } from "../../src/lib/db";

export default defineHandler(async (event) => {
  try {
    const sql = await getSql();
    await sql.query("SELECT 1");
    return { status: "ready" };
  } catch {
    setResponseStatus(event, 503);
    return { status: "unavailable" };
  }
});
