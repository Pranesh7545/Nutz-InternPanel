import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

async function getAuthAdmin() {
  const session = await getSession();
  if (!session || session.user?.role !== "admin") return null;
  return session.user;
}

export async function GET() {
  try {
    const admin = await getAuthAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const requests = await db.supportRequest.findMany({
      where: {
        adminId: Number(admin.id)
      },
      include: {
        intern: {
          select: { name: true, internCode: true, domain: true, profileImage: true }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return NextResponse.json(requests);
  } catch (err) {
    console.error("Failed to fetch admin requests", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await getAuthAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, status, adminResponse } = await req.json();

    const request = await db.supportRequest.update({
      where: {
        id: Number(id),
        adminId: Number(admin.id)
      },
      data: {
        status: status || undefined,
        adminResponse: adminResponse || undefined,
        isReadAdmin: true // Mark as read when admin interacts
      }
    });

    // Notify intern
    try {
      await db.notification.create({
        data: {
          title: adminResponse ? "New Support Response" : `Ticket ${status?.toUpperCase() || "Updated"}`,
          message: adminResponse 
            ? `Your administrator has responded to your ticket: "${request.subject}"` 
            : `Your support ticket "${request.subject}" has been marked as ${status}.`,
          senderAdminId: Number(admin.id),
          receiverInternId: request.internId,
          type: "support_update"
        }
      });
    } catch (notifErr) {
      console.warn("Failed to create notification:", notifErr);
    }

    return NextResponse.json({ success: true, request });
  } catch (err) {
    console.error("Failed to update request", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT() {
  try {
    const admin = await getAuthAdmin();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await db.supportRequest.updateMany({
      where: {
        adminId: Number(admin.id),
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
