import "server-only";
import type { MiddlewareHandler } from "hono/types";
import { auth } from "@/auth/auth";

export const session: MiddlewareHandler = async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });

  c.set("user", session ? session.user : null);
  c.set("session", session ? session.session : null);
  return next();
};
