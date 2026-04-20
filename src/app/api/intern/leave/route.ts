import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

async function getAuthUser() {
  const session = await getSession();
  if (!session) return null;
  return session.user;
}

export async function POST(req: Request) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { startDate, endDate, reason } = await req.json();

    if (!startDate || !endDate || !reason) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const leaveRequest = await db.leaveRequest.create({
      data: {
        internId: Number(user.id),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        reason,
        status: "pending"
      }
    });

    return NextResponse.json({ success: true, leaveRequest });
  } catch (err) {
    console.error("Failed to submit leave request", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const leaves = await db.leaveRequest.findMany({
      where: {
        internId: Number(user.id)
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return NextResponse.json(leaves);
  } catch (err) {
    console.error("Failed to fetch intern leaves", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
