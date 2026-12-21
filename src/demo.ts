import { loadEnvFile } from "node:process";
import { OneClick } from "@oneclick-baas/sdk";

async function main() {
  try {
    loadEnvFile();
  } catch (error) {
    // Allow keys supplied by the shell or CI when no .env file exists.
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
  }

  const apiKey = process.env.ONECLICK_API_KEY;
  if (!apiKey) {
    throw new Error("Missing ONECLICK_API_KEY in .env");
  }

  const baas = new OneClick({
    apiKey,
    baseUrl: process.env.ONECLICK_API_URL || "https://oneclick-baas.com",
  });

  console.log("1. Verifying authenticated access to the project...");
  const ping = await baas.project.ping();
  console.log("   Connected:", ping);

  const testRecipient = process.env.TEST_EMAIL_TO;
  if (testRecipient) {
    console.log(`2. Sending idempotent test email to ${testRecipient}...`);
    const res = await baas.email.send({
      to: testRecipient,
      from_name: "OneClick Starter",
      subject: "OneClick BaaS Starter — Connection Verified",
      text: "Your OneClick BaaS project is connected and ready.",
      idempotencyKey: `starter-check-${new Date().toISOString().slice(0, 13)}`,
    });
    console.log("   Email result:", res);
  } else {
    console.log("2. Set TEST_EMAIL_TO in .env to also test transactional email.");
  }
}

main().catch((err) => {
  console.error("OneClick check failed:", err);
  process.exit(1);
});
