import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const internId = parseInt(id);

    const intern = await db.intern.findUnique({
      where: { id: internId },
      include: {
        attendances: { take: 5, orderBy: { date: 'desc' } },
        _count: {
          select: {
            tasks: true,
            attendances: true,
            accomplishments: true
          }
        }
      }
    });

    if (!intern) {
      return NextResponse.json({ error: "Intern not found" }, { status: 404 });
    }

    return NextResponse.json({ intern });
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

    const paramsObj = await params;
    const internId = parseInt(paramsObj.id);

    // The database transaction deletes all related records to ensure no foreign key violations
    await db.$transaction([
      db.attendance.deleteMany({ where: { internId } }),
      db.task.deleteMany({ where: { assignedTo: internId } }),
      db.dailyAccomplishment.deleteMany({ where: { internId } }),
      db.leaveRequest.deleteMany({ where: { internId } }),
      db.notification.deleteMany({
        where: {
          OR: [
            { senderInternId: internId },
            { receiverInternId: internId }
          ]
        }
      }),
      db.internAuth.deleteMany({ where: { userId: internId } }),
      db.intern.delete({ where: { id: internId } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to delete intern" }, { status: 500 });
  }
}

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
    const internId = parseInt(id);
    const body = await req.json();
    const { name, email, phone, domain, joiningDate, completionDate, gender } = body;

    const intern = await db.intern.update({
      where: { id: internId },
      data: {
        name,
        email,
        phone,
        domain,
        joiningDate: (joiningDate && joiningDate.trim() !== "") ? new Date(joiningDate) : undefined,
        completionDate: (completionDate && completionDate.trim() !== "") ? new Date(completionDate) : undefined,
        gender
      }
    });

    return NextResponse.json({ intern });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update intern" }, { status: 500 });
  }
}
