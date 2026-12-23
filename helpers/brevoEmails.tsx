export interface SendEmailArgs {
  toEmail: string;
  toName?: string;
  subject: string;
  htmlContent: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export async function sendEmail({
  toEmail,
  toName,
  subject,
  htmlContent,
}: SendEmailArgs): Promise<SendEmailResult> {
  try {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
      console.error("BREVO_API_KEY is not set.");
      return { success: false, error: "BREVO_API_KEY is not set" };
    }

    const payload = {
      sender: {
        name: "MoneyTrackrr",
        email: "noreply@moneytrackrr.com",
      },
      to: [
        {
          email: toEmail,
          ...(toName ? { name: toName } : {}),
        },
      ],
      subject,
      htmlContent,
    };

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const rawText = await response.text();
    console.log("Brevo API response status:", response.status);
    console.log("Brevo API raw response:", rawText);

    if (!response.ok) {
      console.error("Brevo API Error:", rawText, "Status:", response.status);
      return { success: false, error: rawText };
    }

    let data;
    try {
      data = JSON.parse(rawText);
    } catch (e) {
      console.error("Failed to parse Brevo response as JSON:", e);
      return { success: false, error: "Invalid JSON response" };
    }
    
    return { success: true, messageId: data?.messageId };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Failed to send email via Brevo:", errorMessage);
    return { success: false, error: errorMessage };
  }
}

export async function sendWelcomeEmail(userEmail: string, userName: string) {
  const htmlContent = `
<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h2 style="color: #10B981;">Welcome to MoneyTrackrr, ${userName}!</h2>
  <p>You've taken the first step toward complete control of your recurring subscriptions and spend.</p>
  <p><a href="https://moneytrackrr.floot.app/dashboard" style="background: #10B981; color: #fff; padding: 10px 20px; border-radius: 6px; text-decoration: none; display: inline-block;">Go to Your Dashboard</a></p>
</div>
  `;

  return sendEmail({
    toEmail: userEmail,
    toName: userName,
    subject: "Welcome to MoneyTrackrr! 🚀",
    htmlContent,
  });
}

export async function sendRenewalAlert(
  userEmail: string,
  serviceName: string,
  amount: string,
  renewalDate: string
) {
  const htmlContent = `
<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h3>Upcoming Charge Alert 🔔</h3>
  <p>Your subscription for <strong>${serviceName}</strong> is scheduled to renew on <strong>${renewalDate}</strong> for <strong>$${amount}</strong>.</p>
  <p>Log in to MoneyTrackrr if you wish to review or consolidate this subscription.</p>
</div>
  `;

  return sendEmail({
    toEmail: userEmail,
    subject: `Upcoming Renewal Notice: ${serviceName}`,
    htmlContent,
  });
}

export async function sendPasswordResetEmail(userEmail: string, resetToken: string) {
  const resetUrl = `https://moneytrackrr.floot.app/reset-password?token=${resetToken}`;
  
  const htmlContent = `
<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h3>Password Reset Request</h3>
  <p>Click the button below to reset your password. If you did not request this, please ignore this email.</p>
  <p><a href="${resetUrl}" style="background: #10B981; color: #fff; padding: 10px 20px; border-radius: 6px; text-decoration: none; display: inline-block;">Reset Password</a></p>
</div>
  `;

  return sendEmail({
    toEmail: userEmail,
    subject: "Reset your MoneyTrackrr password",
    htmlContent,
  });
}