import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || (session.user.role !== "admin" && session.user.role !== "intern")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const holidays = await db.holiday.findMany({
      orderBy: { date: "asc" }
    });

    return NextResponse.json({ holidays });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { date, reason } = await req.json();

    if (!date || !reason) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const holiday = await db.holiday.create({
      data: {
        date: new Date(date),
        reason
      }
    });

    return NextResponse.json({ holiday });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
