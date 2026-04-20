import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function GET() {
  try {
    const session = await getSession();

    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const interns = await db.intern.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ interns });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch interns" }, { status: 500 });
  }
}
import { sendCredentialsEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const session = await getSession();

    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      email,
      password,
      phone,
      domain,
      joiningDate,
      completionDate,
      gender
    } = body;

    // Basic validation
    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Generate unique randomized code starting with (Nutz-)
    let nextCode = "";
    let isUnique = false;
    while (!isUnique) {
      const randomDigits = Math.floor(1000 + Math.random() * 9000).toString();
      nextCode = `Nutz-${randomDigits}`;
      const existing = await db.intern.findUnique({
        where: { internCode: nextCode }
      });
      if (!existing) isUnique = true;
    }

    // Transaction to ensure both records are created
    const newIntern = await db.$transaction(async (tx) => {
      const intern = await tx.intern.create({
        data: {
          internCode: nextCode,
          name,
          email,
          password: bcrypt.hashSync(password, 10),
          phone,
          domain,
          joiningDate: (joiningDate && joiningDate.trim() !== "") ? new Date(joiningDate) : null,
          completionDate: (completionDate && completionDate.trim() !== "") ? new Date(completionDate) : null,
          status: "active",
          gender: gender || null,
          assignedAdminId: parseInt(session.user.id)
        }
      });

      // Create authentication record
      await tx.internAuth.create({
        data: {
          userId: intern.id,
          role: "intern",
          accountAuth: "active"
        }
      });

      return intern;
    });

    // Send Credentials Email (Non-critical)
    try {
      const emailResult = await sendCredentialsEmail(newIntern.email, newIntern.name, newIntern.internCode, password);
      if (!emailResult.success) {
        console.error("[EMAIL_SEND_FAIL]", emailResult.error);
      }
    } catch (emailErr: any) {
      console.error("[EMAIL_SEND_EXCEPTION]", emailErr.message);
    }

    return NextResponse.json({
      intern: newIntern,
      emailSent: true // We still return 201 even if email fails
    }, { status: 201 });
  } catch (error: any) {
    console.error("[CREATE_INTERN_FAIL]", error);
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "Intern Code or Email already exists" }, { status: 400 });
    }
    return NextResponse.json({
      error: `Critical failure: ${error.message}`,
      details: error.stack
    }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession();

    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await req.json();
    const internId = parseInt(id);

    if (!internId) {
      return NextResponse.json({ error: "Intern ID is required" }, { status: 400 });
    }

    // Delete all related records first to avoid foreign key constraints
    await db.$transaction([
      db.attendance.deleteMany({ where: { internId } }),
      db.task.deleteMany({ where: { assignedTo: internId } }),
      db.dailyAccomplishment.deleteMany({ where: { internId } }),
      db.leaveRequest.deleteMany({ where: { internId } }),
      db.notification.deleteMany({
        where: {
          OR: [
            { senderInternId: internId },
            { receiverInternId: internId }
          ]
        }
      }),
      db.supportRequest.deleteMany({ where: { internId } }),
      db.internAuth.deleteMany({ where: { userId: internId } }),
      db.intern.delete({ where: { id: internId } })
    ]);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[DELETE_INTERN_FAIL]", error);
    return NextResponse.json({
      error: "Failed to delete intern",
      details: error.message
    }, { status: 500 });
  }
}
