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

    const { adminId, subject, message } = await req.json();

    if (!adminId || !subject || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const request = await db.supportRequest.create({
      data: {
        internId: Number(user.id),
        adminId: Number(adminId),
        subject,
        message,
        status: "pending"
      }
    });

    return NextResponse.json({ success: true, request });
  } catch (err) {
    console.error("Failed to submit request", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const requests = await db.supportRequest.findMany({
      where: {
        internId: Number(user.id)
      },
      include: {
        admin: {
          select: { name: true, role: true }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return NextResponse.json(requests);
  } catch (err) {
    console.error("Failed to fetch intern requests", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
