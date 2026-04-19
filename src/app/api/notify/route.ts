import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { scanId, status } = body;

    if (!scanId) {
      return NextResponse.json({ error: "scanId is required" }, { status: 400 });
    }

    if (status === "completed") {
      const notification = await prisma.notification.create({
        data: {
          userId:  "clinic-001",
          title:   "New Scan Ready",
          message: `Patient scan ${scanId} is complete and ready for review.`,
          read:    false,
        },
      });

      console.log(`[notify] SCAN_COMPLETED → notificationId=${notification.id} scanId=${scanId}`);

      return NextResponse.json({
        ok: true,
        message: "Notification triggered",
        notificationId: notification.id,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Notification API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  const [notifications, unreadCount] = await prisma.$transaction([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.notification.count({
      where: { userId, read: false },
    }),
  ]);

  return NextResponse.json({ notifications, unreadCount });
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { ids } = body;

    if (!ids || !Array.isArray(ids)) {
      return NextResponse.json({ error: "ids array is required" }, { status: 400 });
    }

    const updated = await prisma.notification.updateMany({
      where: { id: { in: ids } },
      data:  { read: true },
    });

    return NextResponse.json({ updatedCount: updated.count });
  } catch (err) {
    console.error("Notification PATCH Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}