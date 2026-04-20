import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    const intern = await db.intern.findUnique({
      where: { internCode: code },
      select: {
          id: true,
          name: true,
          internCode: true,
          domain: true,
          joiningDate: true,
          status: true,
          attendances: {
              take: 30, // Last 30 days
              orderBy: { date: 'desc' },
              select: {
                  date: true,
                  status: true
              }
          },
          tasks: {
              orderBy: { createdAt: 'desc' },
              select: {
                  title: true,
                  status: true,
                  description: true,
                  createdAt: true
              }
          },
          accomplishments: {
              orderBy: { date: 'desc' },
              select: {
                  description: true,
                  date: true
              }
          },
          _count: {
              select: {
                  tasks: true,
                  attendances: true,
                  accomplishments: true
              }
          }
      }
    });

    if (!intern) {
      return NextResponse.json({ error: "Certificate/Intern not found" }, { status: 404 });
    }

    return NextResponse.json({ intern });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
