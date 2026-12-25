import { db } from "@/lib/db";

export async function createUserNotification(params: {
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}) {
  try {
    await db.notification.create({
      data: {
        userId: params.userId,
        type: params.type,
        title: params.title,
        body: params.body,
        data: (params.data ?? undefined) as object | undefined,
      },
    });
  } catch (error) {
    console.error("Failed to create notification:", error);
  }
}

export async function getUserNotifications(userId: string, limit = 50) {
  return db.notification.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }],
    take: limit,
    select: {
      id: true,
      type: true,
      title: true,
      body: true,
      data: true,
      isRead: true,
      readAt: true,
      createdAt: true,
    },
  });
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  try {
    return await db.notification.count({
      where: { userId, isRead: false },
    });
  } catch {
    return 0;
  }
}

export async function notifyAdmins(params: {
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}) {
  try {
    const admins = await db.user.findMany({
      where: { role: "ADMIN", status: "ACTIVE", deletedAt: null },
      select: { id: true },
    });
    if (admins.length === 0) return;
    await db.notification.createMany({
      data: admins.map((admin) => ({
        userId: admin.id,
        type: params.type,
        title: params.title,
        body: params.body,
        data: (params.data ?? undefined) as object | undefined,
      })),
    });
  } catch (error) {
    console.error("Failed to notify admins:", error);
  }
}
