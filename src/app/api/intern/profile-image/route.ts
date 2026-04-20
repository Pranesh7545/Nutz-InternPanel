import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session || !session.user || session.user.role !== "intern") {
      return NextResponse.json({ error: "Not authenticated as intern" }, { status: 401 });
    }

    const { image } = await request.json();

    if (!image) {
      return NextResponse.json({ error: "No image data provided" }, { status: 400 });
    }

    // Update the intern's profile image
    const updatedIntern = await db.intern.update({
      where: { email: session.user.email },
      data: {
        profileImage: image,
      },
    });

    return NextResponse.json({ 
      success: true, 
      message: "Profile image updated successfully",
      profileImage: updatedIntern.profileImage 
    });
  } catch (error) {
    console.error("Profile image upload error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
