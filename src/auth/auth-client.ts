"use client";
import { adminClient, customSessionClient, inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  plugins: [adminClient(), inferAdditionalFields<typeof auth>(), customSessionClient<typeof auth>()],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  listAccounts,
  updateUser,
  deleteUser,
  admin,
  resetPassword,
  changePassword,
} = authClient;

export type SignInEmailParams = Parameters<typeof signIn.email>[0];
export type SignUpEmailParams = Parameters<typeof signUp.email>[0];
