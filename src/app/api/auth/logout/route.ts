import { NextResponse } from "next/server";
import { logout, getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST() {
  try {
    const session = await getSession();

    if (session && session.user) {
      try {
        if (session.user.role === "admin") {
          await db.adminAuth.create({
            data: { userId: parseInt(session.user.id), role: "admin", accountAuth: "inactive", token: null },
          });
        } else {
          await db.internAuth.create({
            data: { userId: parseInt(session.user.id), role: "intern", accountAuth: "inactive", token: null },
          });
        }
      } catch (dbError) {
        console.error("Database update failed during logout:", dbError);
        // We continue with logout anyway to ensure the user is logged out locally
      }
    }

    await logout();
    return NextResponse.json({ message: "Logged out" });
  } catch (error) {
    console.error("Logout error:", error);
    // Even if something fails, we try to clear the session as a last resort
    await logout();
    return NextResponse.json({ message: "Logged out with errors", error: String(error) });
  }
}
