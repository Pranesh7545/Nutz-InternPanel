import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const admins = await db.admin.findMany({
      select: {
        id: true,
        name: true,
        role: true,
      }
    });

    return NextResponse.json(admins);
  } catch (err) {
    console.error("Failed to fetch admin list", err);
    return NextResponse.json({ error: "Failed to fetch admin list" }, { status: 500 });
  }
}
