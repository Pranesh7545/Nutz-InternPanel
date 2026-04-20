import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendTaskEmail = async (internEmail: string, internName: string, taskTitle: string, status: string, feedback?: string) => {
  if (!process.env.RESEND_API_KEY) return { success: false, error: "RESEND_API_KEY is not set" };

  try {
    const { data, error } = await resend.emails.send({
      from: 'Internship Portal <onboarding@resend.dev>',
      to: [internEmail],
      subject: `Task Update: ${taskTitle} - Status: ${status}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #1e293b;">
          <h2>Task Update: ${taskTitle}</h2>
          <p>Hello ${internName},</p>
          <p>The status of your task <strong>"${taskTitle}"</strong> has been updated to <strong>${status}</strong>.</p>
          ${feedback ? `<p><strong>Feedback:</strong> ${feedback}</p>` : ""}
          <div style="margin-top: 30px;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard" style="background: #4f46e5; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">View Task Details</a>
          </div>
        </div>
      `,
    });

    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

export const sendCertificateEmail = async (internEmail: string, internName: string, internCode: string, domain?: string) => {
  if (!process.env.RESEND_API_KEY) return { success: false, error: "RESEND_API_KEY is not set" };

  const verificationLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/verify/${internCode}`;

  try {
    const { data, error } = await resend.emails.send({
      from: 'Internship Portal <onboarding@resend.dev>',
      to: [internEmail],
      subject: `Official Internship Certificate - ${internName}`,
      html: `
        <div style="font-family: sans-serif; padding: 40px; color: #1e293b; line-height: 1.6;">
            <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 24px; border: 1px solid #f1f5f9; overflow: hidden; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
                <div style="background: #4f46e5; padding: 40px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">Credential Issued</h1>
                </div>
                <div style="padding: 40px;">
                    <p style="font-size: 18px; font-weight: bold; margin-bottom: 24px;">Congratulations, ${internName}!</p>
                    <p>We are pleased to inform you that your official internship completion certificate as a <strong>${domain || 'Professional Intern'}</strong> has been generated.</p>
                    <p style="margin-top: 32px;">You can view and verify your digital credential at any time using the link below:</p>
                    
                    <div style="text-align: center; margin: 40px 0;">
                        <a href="${verificationLink}" style="background: #4f46e5; color: #ffffff; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: bold; display: inline-block;">View Certificate Records</a>
                    </div>

                    <p style="font-size: 12px; color: #64748b; border-top: 1px solid #f1f5f9; padding-top: 24px; margin-top: 32px;">
                        This is an automatically generated email. Your certificate is cryptographically signed and can be verified using the unique QR code on the document.
                    </p>
                </div>
            </div>
        </div>
      `,
    });

    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

export const sendCredentialsEmail = async (internEmail: string, internName: string, internCode: string, password: string) => {
  if (!process.env.RESEND_API_KEY) return { success: false, error: "RESEND_API_KEY is not set" };

  try {
    const { data, error } = await resend.emails.send({
      from: 'Internship Portal <onboarding@resend.dev>',
      to: [internEmail],
      subject: `Your Internship Credentials - ${internName}`,
      html: `
        <div style="font-family: sans-serif; padding: 40px; color: #1e293b; line-height: 1.6;">
            <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 24px; border: 1px solid #f1f5f9; overflow: hidden; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
                <div style="background: #4f46e5; padding: 40px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">Welcome Aboard</h1>
                </div>
                <div style="padding: 40px;">
                    <p style="font-size: 18px; font-weight: bold; margin-bottom: 24px;">Hello, ${internName}!</p>
                    <p>Your official intern profile has been successfully generated in our system. You can now access your dashboard using the credentials below:</p>
                    
                    <div style="background: #f8fafc; padding: 24px; border-radius: 16px; margin: 32px 0; border: 1px solid #e2e8f0;">
                       <p style="margin: 0 0 12px 0; font-size: 14px;"><strong>Intern ID:</strong> <code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-family: monospace;">${internCode}</code></p>
                       <p style="margin: 0; font-size: 14px;"><strong>Temporary Password:</strong> <code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-family: monospace;">${password}</code></p>
                    </div>

                    <p style="color: #64748b; font-size: 14px; margin-bottom: 32px;">Please log in at your earliest convenience to complete your onboarding profile and review your initial tasks.</p>
                    
                    <div style="text-align: center; margin: 40px 0;">
                        <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login" style="background: #4f46e5; color: #ffffff; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: bold; display: inline-block;">Access Intern Portal</a>
                    </div>

                    <p style="font-size: 11px; color: #94a3b8; text-align: center;">
                        This is an automated security notification. If you did not expect this invitation, please contact your program administrator.
                    </p>
                </div>
            </div>
        </div>
      `,
    });

    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};
