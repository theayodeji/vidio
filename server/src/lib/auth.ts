import { betterAuth } from "better-auth";

export const auth = betterAuth({
  database: process.env.MONGODB_URI as string, // Better-auth can take raw URIs for native mongodb connections or object configurations
  emailAndPassword: {
    enabled: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) => {
      console.log(
        `Please verify the email for ${user.email} at the following URL: ${url}`,
      );
      // TODO: Implement external email provider (e.g. Resend, Sendgrid) later
    },
  },
  trustedOrigins: ["http://localhost:5173", process.env.CLIENT_URL!],
});
