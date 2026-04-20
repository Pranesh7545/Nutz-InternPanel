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
    if (!admin) return NextResponse.json({ count: 0 });

    const [supportCount, leaveCount] = await Promise.all([
      db.supportRequest.count({
        where: { adminId: Number(admin.id), isReadAdmin: false, status: "pending" }
      }),
      db.leaveRequest.count({
        where: { isReadAdmin: false, status: "pending" }
      })
    ]);

    return NextResponse.json({ count: supportCount + leaveCount });
  } catch (err) {
    return NextResponse.json({ count: 0 });
  }
}
