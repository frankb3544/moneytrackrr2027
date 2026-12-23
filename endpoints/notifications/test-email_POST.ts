import { schema, OutputType } from "./test-email_POST.schema";
import superjson from 'superjson';
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { NotAuthenticatedError } from "../../helpers/getSetServerSession";
import { sendEmail } from "../../helpers/brevoEmails";

export async function handle(request: Request) {
  console.log("Starting test-email_POST endpoint");

  try {
    // Authenticate user
    console.log("Attempting to get server user session...");
    const { user } = await getServerUserSession(request);
    console.log(`Successfully authenticated user: ${user.email} (${user.id})`);

    // Validate input (though it's empty in this case)
    const text = await request.text();
    const json = text ? superjson.parse(text) : {};
    schema.parse(json);

    console.log(`Sending email via Brevo to ${user.email}...`);
    
    const result = await sendEmail({
      toEmail: user.email,
      toName: user.displayName || undefined,
      subject: "Test Email from MoneyTrackrr",
      htmlContent: `
        <div style="font-family: sans-serif; line-height: 1.5; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
          <h2 style="color: #10B981;">Test Email</h2>
          <p>Hello ${user.displayName || 'there'},</p>
          <p>This is a test email from <strong>MoneyTrackrr</strong>.</p>
          <p>Your email notifications are working perfectly! 🎉</p>
          <p>You can now receive updates about your subscriptions and spending alerts directly in your inbox.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #888;">You received this because you requested a test email from your account settings in MoneyTrackrr.</p>
        </div>
      `,
    });

    if (!result.success) {
      throw new Error(result.error || "Failed to send email via Brevo");
    }

    console.log(`Test email sent successfully to ${user.email}`);

    return new Response(
      superjson.stringify({ 
        success: true, 
        message: "Test email sent successfully!" 
      } satisfies OutputType)
    );
  } catch (error) {
    console.error("Test email endpoint error:", error);
    
    if (error instanceof NotAuthenticatedError) {
      return new Response(
        superjson.stringify({ error: "Unauthorized" }),
        { status: 401 }
      );
    }

    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
    return new Response(
      superjson.stringify({ error: errorMessage }),
      { status: 400 }
    );
  }
}