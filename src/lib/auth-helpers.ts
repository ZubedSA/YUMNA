import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import type { UserRole } from "@prisma/client";

export async function getCurrentSession() {
  return auth();
}

export async function requireSession(redirectTo = "/login") {
  const session = await auth();
  if (!session?.user?.id) {
    redirect(redirectTo);
  }
  return session;
}

export async function requireRole(allowedRoles: UserRole[]) {
  const session = await requireSession("/login");
  if (!allowedRoles.includes(session.user.role)) {
    redirect("/dashboard");
  }
  return session;
}

export async function requireAdmin() {
  return requireRole(["ADMIN"]);
}

export function isOwnerOrAdmin(
  sessionUser: { id: string; role: UserRole },
  ownerId: string
): boolean {
  return sessionUser.role === "ADMIN" || sessionUser.id === ownerId;
}
