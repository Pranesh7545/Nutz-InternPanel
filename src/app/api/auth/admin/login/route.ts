import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { login } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and Password are required" }, { status: 400 });
    }

    let admin = await db.admin.findUnique({
      where: { email }
    });

    if (!admin) {
      return NextResponse.json({ error: "Invalid Admin Credentials" }, { status: 404 });
    }

    // Check Admin Authentication Status (Find latest record)
    const adminAuth = await db.adminAuth.findFirst({
      where: { userId: admin.id },
      orderBy: { createdAt: "desc" }
    }).catch(() => null);

    if (adminAuth && adminAuth.accountAuth === "suspended") {
      return NextResponse.json({
        error: "Administrative Account Suspended",
        details: "Your account is currently BLOCKED. Please contact the primary system architect for authorization."
      }, { status: 403 });
    }

    // Check password
    const isPasswordCorrect = bcrypt.compareSync(password, admin.password);
    if (!isPasswordCorrect) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }

    // Login the session
    const token = await login({
      id: admin.id.toString(),
      name: admin.name,
      email: admin.email,
      role: "admin"
    });

    // Update Admin Authentication Status (Create new session entry)
    try {
      await db.adminAuth.create({
        data: {
          userId: admin.id,
          role: "admin",
          accountAuth: "active",
          token: token
        },
      });
    } catch (authErr) {
      console.warn("[ADMIN_AUTH_UPDATE_SKIPPED] Session status not tracked.", authErr);
    }

    return NextResponse.json({
      message: "Admin Login successful",
      token: token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
