import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const threadId  = searchParams.get("threadId");
  const patientId = searchParams.get("patientId");

  if (threadId) {
    const thread = await prisma.thread.findUnique({
      where: { id: threadId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });

    if (!thread) {
      return NextResponse.json({ thread: null, messages: [] });
    }

    return NextResponse.json({ thread, messages: thread.messages });
  }

  if (patientId) {
    const thread = await prisma.thread.findFirst({
      where: { patientId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });

    if (!thread) {
      return NextResponse.json({ thread: null, messages: [] });
    }

    return NextResponse.json({ thread, messages: thread.messages });
  }

  return NextResponse.json({ error: "Provide threadId or patientId" }, { status: 400 });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { patientId, content, sender } = body;

    if (!patientId || !content || !sender) {
      return NextResponse.json(
        { error: "patientId, content, and sender are required" },
        { status: 400 }
      );
    }

    if (!["patient", "dentist"].includes(sender)) {
      return NextResponse.json(
        { error: "sender must be 'patient' or 'dentist'" },
        { status: 400 }
      );
    }

    const message = await prisma.$transaction(async (tx) => {
      let thread = await tx.thread.findFirst({ where: { patientId } });

      if (!thread) {
        thread = await tx.thread.create({
          data: { patientId, updatedAt: new Date() },
        });
      } else {
        await tx.thread.update({
          where: { id: thread.id },
          data:  { updatedAt: new Date() },
        });
      }

      return tx.message.create({
        data: {
          threadId: thread.id,
          content,
          sender,
        },
      });
    });

    return NextResponse.json({ ok: true, message }, { status: 201 });
  } catch (err) {
    console.error("Messaging API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}