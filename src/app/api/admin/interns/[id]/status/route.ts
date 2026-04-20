import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const paramsObj = await params;
    const { status } = await req.json();
    const internId = parseInt(paramsObj.id);

    console.log(`[STATUS_UPDATE_ATTEMPT] ID=${internId}, Status=${status}`);

    if (isNaN(internId)) {
      return NextResponse.json({ error: "Invalid Intern ID: " + paramsObj.id }, { status: 400 });
    }

    if (!["active", "inactive"].includes(status)) {
      return NextResponse.json({ error: "Invalid status value: " + status }, { status: 400 });
    }

    // Atomic update of both registry and auth status
    const result = await db.$transaction(async (tx) => {
      const updatedIntern = await tx.intern.update({
        where: { id: internId },
        data: { status },
      });

      // Also record status change in auth logs
      await tx.internAuth.create({
        data: { 
          userId: internId, 
          role: "intern", 
          accountAuth: status 
        },
      });

      return updatedIntern;
    });

    console.log(`[STATUS_UPDATE_SUCCESS] ID=${internId}`);
    return NextResponse.json({ intern: result });
  } catch (error: any) {
    console.error("[STATUS_UPDATE_FAIL]", error);
    return NextResponse.json({
      error: "Critical Database Error during status update",
      details: error.message || "No error message available",
      code: error.code || "DB_ERROR"
    }, { status: 500 });
  }
}
