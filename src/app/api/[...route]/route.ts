import { handle } from "hono/vercel";
import { auth } from "@/auth/auth";
import { createHonoApp } from "@/lib/hono/core/factory";

const app = createHonoApp()
  .basePath("/api")
  .on(["POST", "GET"], "/auth/*", (c) => auth.handler(c.req.raw));

const handler = handle(app);

export { handler as GET, handler as POST, handler as PUT, handler as DELETE, handler as PATCH };
