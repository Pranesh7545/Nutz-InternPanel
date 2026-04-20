import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

async function getAuthAdmin() {
  const session = await getSession();
  if (!session || session.user.role !== "admin") return null;
  return session.user;
}

export async function GET(req: Request) {
  try {
    const admin = await getAuthAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const leaves = await db.leaveRequest.findMany({
      include: {
        intern: {
          select: { name: true, internCode: true, domain: true, profileImage: true }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return NextResponse.json(leaves);
  } catch (err) {
    console.error("Failed to fetch all leave requests", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await getAuthAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, status } = await req.json();

    if (!id || !status) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const leaveRequest = await db.leaveRequest.update({
      where: { id: Number(id) },
      data: {
        status,
        approvedBy: Number(admin.id)
      }
    });

    // Notify intern
    try {
      await db.notification.create({
        data: {
          title: `Leave ${status.toUpperCase()}`,
          message: `Your leave request for ${new Date(leaveRequest.startDate).toLocaleDateString()} to ${new Date(leaveRequest.endDate).toLocaleDateString()} has been ${status}.`,
          senderAdminId: Number(admin.id),
          receiverInternId: leaveRequest.internId,
          type: "leave_update"
        }
      });
    } catch (notifErr) {
      console.warn("Failed to create notification:", notifErr);
    }

    return NextResponse.json({ success: true, leaveRequest });
  } catch (err) {
    console.error("Failed to update leave request", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
export async function PUT() {
  try {
    const admin = await getAuthAdmin();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await db.leaveRequest.updateMany({
      where: {
        status: "pending",
        isReadAdmin: false
      },
      data: {
        isReadAdmin: true
      }
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: "Failed to mark as read" }, { status: 500 });
  }
}
