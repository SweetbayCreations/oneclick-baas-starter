import { OneClickClient } from "./oneclick.js";

async function main() {
  const oc = new OneClickClient();

  console.log("1. Verifying project credentials and isolated PostgreSQL...");
  const ping = await oc.ping();
  console.log("   Connected:", ping);

  const testRecipient = process.env.TEST_EMAIL_TO;
  if (testRecipient) {
    console.log(`2. Sending idempotent test email to ${testRecipient}...`);
    const res = await oc.sendEmail({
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
