import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { login } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const { internCode, password } = await request.json();

    if (!internCode || !password) {
      return NextResponse.json({ error: "Intern Code and Password are required" }, { status: 400 });
    }

    const intern = await db.intern.findUnique({
      where: { internCode },
    });

    if (!intern) {
      return NextResponse.json({ error: "Invalid Intern Code" }, { status: 404 });
    }

    // Check if intern is active
    if (intern.status === "inactive" || intern.status === "suspended") {
      return NextResponse.json({
        error: "Account Access Denied",
        details: "Your account is currently inactive or suspended. Please contact your administrator."
      }, { status: 403 });
    }

    // Direct password check
    const isPasswordCorrect = bcrypt.compareSync(password, intern.password);
    if (!isPasswordCorrect) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }

    // Login the session
    console.log("[DEBUG] Intern authenticated, generating token...");
    const token = await login({
      id: intern.id.toString(),
      name: intern.name,
      email: intern.email,
      role: "intern"
    });
    console.log("[DEBUG] Token generated:", token.substring(0, 10) + "...");

    // Update intern auth status (Create new session entry)
    try {
      console.log("[DEBUG] Attempting to create intern_auth record for userId:", intern.id);
      await db.internAuth.create({
        data: { 
          userId: intern.id, 
          role: "intern",
          accountAuth: "active",
          token: token 
        },
      });
      console.log("[DEBUG] Auth record created successfully");
    } catch (authErr) {
      console.warn("[INTERN_AUTH_LOG_SKIPPED] FAILED TO CREATE AUTH LOG:", authErr);
      // We do not return 500 here to allow the user to still log in even if logging fails
    }

    return NextResponse.json({
      message: "Login successful",
      token: token,
      user: {
        id: intern.id,
        name: intern.name,
        email: intern.email,
        role: "intern"
      }
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json({
      error: "Internal server error",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
