import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "./auth/middleware";
import { getSql } from "./db";

export const storeProfilePhoto = createServerFn({ method: "POST" })
  .validator((image: string) => z.string().max(12000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/).parse(image))
  .middleware([authMiddleware])
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    const sql = await getSql();
    await sql`insert into profile_photos (id, image_data) values (${id}, ${data})`;
    return `/profile-photo/${id}`;
  });
