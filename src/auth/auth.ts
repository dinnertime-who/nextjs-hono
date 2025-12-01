import "server-only";
import { type BetterAuthOptions, betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { comparePassword, hashPassword } from "@/lib/server/bcrypt.server";
import { prisma } from "@/lib/server/prisma.server";

const betterAuthConfig = {
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  advanced: {
    cookies: {
      state: {
        attributes: { sameSite: "none", secure: true },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 4,
    password: {
      hash(password) {
        return hashPassword(password);
      },
      verify(data) {
        return comparePassword(data.password, data.hash);
      },
    },
  },
  plugins: [
    admin({
      defaultRole: "user",
    }),
    nextCookies(),
  ],
} satisfies BetterAuthOptions;

export const auth = betterAuth({
  ...betterAuthConfig,
});

export type AuthType = {
  user: typeof auth.$Infer.Session.user | null;
  session: typeof auth.$Infer.Session.session | null;
};

export type User = typeof auth.$Infer.Session.user;
export type Session = typeof auth.$Infer.Session;
