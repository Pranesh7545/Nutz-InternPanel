import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = session.user;

    if (user.role === "admin") {
      // For Admin: New requests from interns
      const [supportRequests, leaveRequests, generalNotifications] = await Promise.all([
        db.supportRequest.findMany({
          where: { adminId: Number(user.id), isReadAdmin: false, status: "pending" },
          include: { intern: { select: { name: true } } },
          orderBy: { createdAt: "desc" }
        }),
        db.leaveRequest.findMany({
          where: { status: "pending" },
          include: { intern: { select: { name: true } } },
          orderBy: { createdAt: "desc" }
        }),
        db.notification.findMany({
          where: { receiverAdminId: Number(user.id), isRead: false },
          orderBy: { createdAt: "desc" }
        })
      ]);

      const formatted = [
        ...supportRequests.map((n: any) => ({
          id: `support-${n.id}`,
          title: "New Support Request",
          message: `From ${n.intern.name}: ${n.subject}`,
          time: n.createdAt,
          type: "request",
          href: "/admin/requests"
        })),
        ...leaveRequests.map((l: any) => ({
          id: `leave-req-${l.id}`,
          title: "New Leave Request",
          message: `From ${l.intern.name} for ${new Date(l.startDate).toLocaleDateString()}`,
          time: l.createdAt,
          type: "leave",
          href: "/admin/requests"
        })),
        ...generalNotifications.map((n: any) => ({
          id: `notif-${n.id}`,
          realId: n.id,
          title: n.title,
          message: n.message,
          time: n.createdAt,
          type: n.type,
          href: n.type === "task" ? "/admin/tasks" : "/admin/dashboard"
        }))
      ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

      return NextResponse.json({ notifications: formatted.slice(0, 10) });
    } else {
      // For Intern: Responses from admins AND Task Assignments
      const [supportRequests, generalNotifications] = await Promise.all([
        db.supportRequest.findMany({
          where: { internId: Number(user.id), isReadIntern: false, adminResponse: { not: null } },
          include: { admin: { select: { name: true } } },
          orderBy: { updatedAt: "desc" }
        }),
        db.notification.findMany({
          where: { receiverInternId: Number(user.id), isRead: false },
          orderBy: { createdAt: "desc" }
        })
      ]);

      const formatted = [
        ...supportRequests.map((n: any) => ({
          id: `support-${n.id}`,
          title: "Message from Administrator",
          message: `${n.admin.name} responded to your request: ${n.subject}`,
          time: n.updatedAt,
          type: "response",
          href: "/support"
        })),
        ...generalNotifications.map((n: any) => ({
          id: `notif-${n.id}`,
          realId: n.id,
          title: n.title,
          message: n.message,
          time: n.createdAt,
          type: n.type,
          href: n.type === "task" ? "/tasks" : 
                n.type === "leave_update" ? "/attendance" :
                n.type === "support_update" ? "/support" : "/"
        }))
      ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

      return NextResponse.json({ notifications: formatted.slice(0, 10) });
    }
  } catch (err) {
    console.error("Notifications fetch failed", err);
    return NextResponse.json({ notifications: [] });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const data = await req.json();
    const id = data.id;

    if (id) {
      if (typeof id === 'string' && id.startsWith('support-')) {
        const realId = Number(id.split('-')[1]);
        if (session.user.role === "admin") {
          await db.supportRequest.update({ where: { id: realId }, data: { isReadAdmin: true } });
        } else {
          await db.supportRequest.update({ where: { id: realId }, data: { isReadIntern: true } });
        }
      } else if (typeof id === 'string' && id.startsWith('notif-')) {
        const realId = Number(id.split('-')[1]);
        await db.notification.update({ where: { id: realId }, data: { isRead: true } });
      }
    } else {
      // Mark ALL as read
      if (session.user.role === "admin") {
        await Promise.all([
          db.supportRequest.updateMany({
            where: { adminId: Number(session.user.id), isReadAdmin: false },
            data: { isReadAdmin: true }
          }),
          db.notification.updateMany({
            where: { receiverAdminId: Number(session.user.id), isRead: false },
            data: { isRead: true }
          })
        ]);
      } else {
        await Promise.all([
          db.supportRequest.updateMany({
            where: { internId: Number(session.user.id), isReadIntern: false, adminResponse: { not: null } },
            data: { isReadIntern: true }
          }),
          db.notification.updateMany({
            where: { receiverInternId: Number(session.user.id), isRead: false },
            data: { isRead: true }
          })
        ]);
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Patch update failed", err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
