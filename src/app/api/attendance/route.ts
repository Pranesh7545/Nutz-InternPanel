import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { format } from "date-fns";

export async function GET() {
  try {
    const session = await getSession();
    
    if (!session || !session.user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const intern = await db.intern.findUnique({
      where: { email: session.user.email },
    });
    
    if (!intern) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const logs = await db.attendance.findMany({
      where: { internId: intern.id },
      orderBy: { date: "desc" },
    });
    
    // Fetch accomplishments to associate with logs
    const accomplishments = await db.dailyAccomplishment.findMany({
      where: { internId: intern.id },
    });

    // Convert to matching frontend Session type
    const formatted = logs.map((l: any) => {
      const accomplishment = accomplishments.find(a => 
        format(a.date, "yyyy-MM-dd") === format(l.date, "yyyy-MM-dd")
      );
      
      // Helper to combine date from l.date and time from checkIn/Out
      const combineDateTime = (time: Date | string | null) => {
        if (!time) return null;
        try {
          const t = new Date(time);
          const d = new Date(l.date);
          // Combine: use l.date's day and l.checkIn's time
          d.setHours(t.getHours(), t.getMinutes(), t.getSeconds());
          return d.toISOString();
        } catch {
          return null;
        }
      };

      return {
        id: l.id.toString(),
        date: format(l.date, "yyyy-MM-dd"),
        checkIn: combineDateTime(l.checkIn),
        checkOut: combineDateTime(l.checkOut),
        tasks: accomplishment?.description || null,
        status: l.status
      };
    });
    
    return NextResponse.json(formatted);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
