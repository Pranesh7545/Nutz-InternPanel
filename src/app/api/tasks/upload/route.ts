import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files uploaded" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public/uploads");
    
    const savedFileUrls = await Promise.all(
        files.map(async (file) => {
            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);
            
            // Create a unique filename
            const filename = `${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
            const filepath = path.join(uploadDir, filename);
            
            await writeFile(filepath, buffer);
            return `/uploads/${filename}`;
        })
    );

    return NextResponse.json({ urls: savedFileUrls });
  } catch (error) {
    console.error("UPLOAD_ERROR:", error);
    return NextResponse.json({ error: "Failed to upload files" }, { status: 500 });
  }
}
