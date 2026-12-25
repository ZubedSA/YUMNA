import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import type { UserRole } from "@prisma/client";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db) as never,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await db.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
        });

        if (!user || !user.passwordHash || user.status !== "ACTIVE") {
          return null;
        }

        const isValid = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash
        );
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = ((user as { role?: UserRole }).role ?? "CUSTOMER") as UserRole;
        token.status = "ACTIVE";
        token.checkedAt = Date.now();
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
