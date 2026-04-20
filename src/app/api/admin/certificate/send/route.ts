import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { sendCertificateEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { internEmail, internName, internCode, domain } = body;

    if (!internEmail) {
      return NextResponse.json({ error: "Intern email is required" }, { status: 400 });
    }

    const result = await sendCertificateEmail(internEmail, internName, internCode, domain);

    if (!result.success) {
      console.error("CERTIFICATE_EMAIL_ERROR:", result.error);
      
      let friendlyMessage = result.error || "Failed to send email";
      if (result.error?.includes("onboarding")) {
         friendlyMessage = "Resend is in onboarding mode. You can currently only send emails to your own Resend account email. Verify your domain at resend.com to send to interns.";
      }
      
      return NextResponse.json({ error: friendlyMessage }, { status: 400 });
    }

    return NextResponse.json({ success: true, data: result.data });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
