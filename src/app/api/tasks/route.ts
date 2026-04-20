import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

async function getAuthUser() {
  const session = await getSession();
  if (!session) return null;
  return session.user;
}

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const tasks = await db.task.findMany({
      where: {
        assignedTo: Number(user.id)
      },
      include: {
        admin: { select: { name: true } }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(tasks);
  } catch (err) {
    console.error("Failed to fetch intern tasks", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id, status, description } = await req.json();

    const task = await db.task.update({
      where: {
        id: Number(id),
        assignedTo: Number(user.id)
      },
      data: {
        status: status, // 'in-progress' or 'completed'
        description: description || undefined
      }
    });

    return NextResponse.json({ success: true, task });
  } catch (err) {
    console.error("Failed to update task status", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
