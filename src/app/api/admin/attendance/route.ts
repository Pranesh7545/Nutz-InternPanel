import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { format } from "date-fns";

export async function GET() {
  try {
    const session = await getSession();
    
    if (!session || !session.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const logs = await db.attendance.findMany({
      include: {
        intern: {
          select: {
            name: true,
            email: true,
            internCode: true,
            domain: true
          }
        }
      },
      orderBy: { date: "desc" },
    });
    
    // Fetch all active interns to calculate absentees
    const activeInterns = await db.intern.findMany({
      where: { status: "active" },
      select: { id: true, name: true, internCode: true, domain: true }
    });
    
    // Fetch all accomplishments to associate
    const accomplishments = await db.dailyAccomplishment.findMany();

    const formatted = logs.map((l: any) => {
      const accomplishment = accomplishments.find((a: any) => 
        a.internId === l.internId && 
        format(a.date, "yyyy-MM-dd") === format(l.date, "yyyy-MM-dd")
      );
      
      const formatTime = (time: any) => {
        if (!time) return null;
        try {
          const d = new Date(time);
          return d.toISOString();
        } catch {
          return null;
        }
      };

      // Determine "Overlate" status (e.g., if check-in > 9:30 AM)
      let finalStatus = l.status;
      if (l.checkIn) {
        const checkInTime = new Date(l.checkIn);
        const hours = checkInTime.getHours();
        const minutes = checkInTime.getMinutes();
        if (hours > 9 || (hours === 9 && minutes > 30)) {
          finalStatus = "Overlate";
        }
      }

      return {
        id: l.id.toString(),
        internId: l.internId,
        internName: l.intern.name,
        internCode: l.intern.internCode,
        domain: l.intern.domain,
        date: format(l.date, "yyyy-MM-dd"),
        checkIn: formatTime(l.checkIn),
        checkOut: formatTime(l.checkOut),
        tasks: accomplishment?.description || null,
        status: finalStatus
      };
    });
    
    // Fetch approved leaves
    const approvedLeaves = await db.leaveRequest.findMany({
      where: { status: "approved" },
      include: {
        intern: {
          select: {
            id: true,
            name: true,
            internCode: true,
            domain: true
          }
        }
      }
    });
    
    return NextResponse.json({
      logs: formatted,
      totalActiveInterns: activeInterns,
      leaves: approvedLeaves
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
