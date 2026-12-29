import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";
import type { UserRole } from "@prisma/client";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  adapter: PrismaAdapter(db) as never,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ account, profile, user }) {
      if (account?.provider !== "google") {
        return false;
      }

      const emailVerified = (profile as { email_verified?: boolean } | undefined)
        ?.email_verified;
      if (emailVerified === false) {
        return false;
      }

      const normalizedEmail = (user.email ?? profile?.email ?? "")
        .trim()
        .toLowerCase();
      if (!normalizedEmail) {
        return false;
      }

      try {
        const existingUser = await db.user.findUnique({
          where: { email: normalizedEmail },
          select: { status: true, deletedAt: true },
        });
        if (
          existingUser &&
          (existingUser.deletedAt || existingUser.status !== "ACTIVE")
        ) {
          return false;
        }
      } catch {
        // Allow OAuth flow to proceed cleanly only if DB read hiccups transiently
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        const userId = user.id as string;
        token.id = userId;
        token.role = ((user as { role?: UserRole }).role ?? "CUSTOMER") as UserRole;
        token.status = "ACTIVE";
        token.checkedAt = Date.now();

        if (userId) {
          try {
            const dbUser = await db.user.findUnique({
              where: { id: userId },
              select: { role: true, status: true, deletedAt: true },
            });
            if (!dbUser || dbUser.deletedAt || dbUser.status !== "ACTIVE") {
              token.status = "SUSPENDED";
            } else {
              token.role = dbUser.role;
              token.status = "ACTIVE";
            }
          } catch {
            // Keep default token values on transient DB hiccup
          }
        }
        return token;
      }

      // Periodically re-verify user status against Neon so suspended users lose access quickly
      const userId = typeof token.id === "string" ? token.id : null;
      const lastChecked =
        typeof token.checkedAt === "number" ? token.checkedAt : 0;
      const FIVE_MINUTES_MS = 5 * 60 * 1000;

      if (userId && Date.now() - lastChecked > FIVE_MINUTES_MS) {
        try {
          const freshUser = await db.user.findUnique({
            where: { id: userId },
            select: { role: true, status: true, deletedAt: true },
          });
          if (!freshUser || freshUser.deletedAt || freshUser.status !== "ACTIVE") {
            token.status = "SUSPENDED";
          } else {
            token.role = freshUser.role;
            token.status = "ACTIVE";
          }
          token.checkedAt = Date.now();
        } catch {
          // Keep existing token temporarily on transient DB hiccup
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (token.status === "SUSPENDED") {
          session.user.id = "";
          session.user.role = "CUSTOMER";
          return session;
        }
        session.user.id = token.id as string;
        session.user.role = (token.role as UserRole) ?? "CUSTOMER";
      }
      return session;
    },
  },
});
