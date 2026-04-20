import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { format, startOfDay } from "date-fns";
import { getSession } from "@/lib/auth";

export async function POST() {
  try {
    const session = await getSession();
    
    if (!session || !session.user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const intern = await db.intern.findUnique({
      where: { email: session.user.email },
    });
    
    if (!intern) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // CRITICAL: Ensure we use the LOCAL date for the database, not UTC-shifted date
    const todayStr = format(new Date(), "yyyy-MM-dd");
    const todayDate = new Date(todayStr); // This creates a date at 00:00:00 and avoids the 18:30 shift
    
    // Check if there's already a session for today (active or completed)
    const existing = await db.attendance.findFirst({
      where: { 
        internId: intern.id, 
        date: todayDate 
      },
    });
    
    if (existing) {
      const isCompleted = !!existing.checkOut;
      return NextResponse.json({ 
        error: isCompleted ? "Daily session already completed" : "Already checked in" 
      }, { status: 400 });
    }

    const log = await db.attendance.create({
      data: {
        internId: intern.id,
        date: todayDate,
        checkIn: new Date(), // Prisma will handle the time session-aware
        status: "present",
      }
    });
    
    const combineCurrentTimeWithDate = (time: Date | null) => {
      if (!time) return null;
      try {
        const t = new Date(time);
        const d = new Date(todayDate);
        d.setHours(t.getHours(), t.getMinutes(), t.getSeconds());
        return d.toISOString();
      } catch {
        return null;
      }
    };

    return NextResponse.json({
      id: log.id.toString(),
      date: todayStr, // Return the exact string for the frontend
      checkIn: combineCurrentTimeWithDate(log.checkIn),
      checkOut: null,
      status: log.status,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
