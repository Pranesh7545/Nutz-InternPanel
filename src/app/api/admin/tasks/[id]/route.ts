import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { sendTaskEmail } from "@/lib/email";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const taskId = parseInt(id);
    const body = await req.json();
    const { status, description } = body;

    const task = await db.task.update({
      where: { id: taskId },
      data: {
          status,
          ...(description ? { description } : {})
      },
      include: {
        intern: { select: { name: true, email: true } }
      }
    });

    // Extract feedback from description if it was a rework
    const feedbackMatch = description?.match(/--- REWORK FEEDBACK ---\n([\s\S]*)$/);
    const feedback = feedbackMatch ? feedbackMatch[1].trim() : undefined;

    // Send Status Update Email
    await sendTaskEmail(task.intern.email, task.intern.name, task.title, status, feedback);

    // Also create a persistent notification record
    await db.notification.create({
      data: {
        title: `Task Update: ${status.toUpperCase()}`,
        message: feedback ? `Rework requested: ${feedback}` : `Administrator approved your task: ${task.title}`,
        senderAdminId: parseInt(session.user.id),
        receiverInternId: task.assignedTo,
        type: "task",
        isRead: false
      }
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const taskId = parseInt(id);

    await db.task.delete({
      where: { id: taskId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to delete task" }, { status: 500 });
  }
}
