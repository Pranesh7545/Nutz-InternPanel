import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { format } from "date-fns";

export async function POST(req: Request) {
  try {
    const { tasks } = await req.json();
    const session = await getSession();
    
    if (!session || !session.user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    if (!tasks) return NextResponse.json({ error: "Tasks required" }, { status: 400 });
    
    const intern = await db.intern.findUnique({
      where: { email: session.user.email },
    });
    
    if (!intern) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const active = await db.attendance.findFirst({
      where: { 
        internId: intern.id, 
        checkOut: null 
      },
      orderBy: { date: "desc" },
    });
    
    if (!active) return NextResponse.json({ error: "Not checked in today" }, { status: 400 });

    const now = new Date();

    // 1. Update attendance record
    const log = await db.attendance.update({
      where: { id: active.id },
      data: {
        checkOut: new Date(), // Use Date object for Prisma
      }
    });

    // 2. Log daily accomplishment with the EXACT LOCAL date string
    const todayStr = format(new Date(), "yyyy-MM-dd");
    const todayDate = new Date(todayStr); // Avoid UTC shift
    
    await db.dailyAccomplishment.create({
      data: {
        internId: intern.id,
        description: tasks,
        date: todayDate, // Record exactly as today's local date
      }
    });
    
    const formatTime = (time: Date | string | null) => {
      if (!time) return null;
      try {
        const d = new Date(time);
        if (!isNaN(d.getTime())) return d.toISOString();
        return new Date(`1970-01-01T${time}Z`).toISOString();
      } catch {
        return null;
      }
    };
    
    return NextResponse.json({
      id: log.id.toString(),
      date: format(log.date, "yyyy-MM-dd"),
      checkIn: formatTime(log.checkIn),
      checkOut: formatTime(log.checkOut),
      tasks: tasks,
    });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
