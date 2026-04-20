import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function GET() {
  try {
    const session = await getSession();
    
    if (!session || !session.user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const intern = await db.intern.findUnique({
      where: { email: session.user.email },
    });
    
    if (!intern) {
      return NextResponse.json({ error: "Intern not found" }, { status: 404 });
    }
    
    return NextResponse.json(intern);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, email, password, domain, phone } = await request.json();
    
    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, Email and Password are required" }, { status: 400 });
    }

    const existingUser = await db.intern.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json({ error: "Intern with this email already exists" }, { status: 400 });
    }
    
    // Generate unique 4 digit code
    let internCode = "";
    let isUnique = false;
    while (!isUnique) {
        internCode = Math.floor(1000 + Math.random() * 9000).toString();
        const check = await db.intern.findUnique({ where: { internCode } });
        if (!check) isUnique = true;
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    const intern = await db.intern.create({
      data: {
        name,
        email,
        password: hashedPassword,
        internCode,
        domain,
        phone,
      }
    });

    return NextResponse.json(intern);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error: " + (error as any).message }, { status: 500 });
  }
}
