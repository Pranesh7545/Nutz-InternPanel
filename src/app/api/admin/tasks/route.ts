import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

async function getAuthAdmin() {
  const session = await getSession();
  if (!session || session.user?.role !== "admin") return null;
  return session.user;
}

import { sendTaskEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const admin = await getAuthAdmin();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { title, description, assignedTo, deadline } = await req.json();

    if (!title || !assignedTo) {
      return NextResponse.json({ error: "Title and Assignee are required" }, { status: 400 });
    }

    const task = await db.task.create({
      data: {
        title,
        description,
        assignedTo: Number(assignedTo),
        assignedBy: Number(admin.id),
        status: "pending",
        deadline: deadline ? new Date(deadline) : null
      },
      include: {
        intern: { select: { name: true, email: true } }
      }
    });

    // Create Notification for the assigned intern
    await db.notification.create({
      data: {
        title: "New Tactical Deployment",
        message: `Administrator ${admin.name} assigned a new milestone: ${title}`,
        senderAdminId: Number(admin.id),
        receiverInternId: Number(assignedTo),
        type: "task",
        isRead: false
      }
    });

    // Send Email to the assigned intern
    await sendTaskEmail(task.intern.email, task.intern.name, task.title, "assigned");

    return NextResponse.json({ success: true, task });
  } catch (err) {
    console.error("Task creation failed", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const admin = await getAuthAdmin();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const tasks = await db.task.findMany({
      include: {
        intern: { select: { name: true, domain: true } },
        admin: { select: { name: true } }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(tasks);
  } catch (err) {
    console.error("Task fetch failed", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
